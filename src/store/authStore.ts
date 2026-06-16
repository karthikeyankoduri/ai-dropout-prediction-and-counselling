import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

type UserType = 'student' | 'counsellor' | null;

interface AuthState {
  userType: UserType;
  studentId: string | null;
  counsellorEmail: string | null;
  counsellorClass: string | null; // e.g., "B.Tech CS 2nd Year"
  googleAccessToken: string | null;
  loginStudent: (studentId: string) => void;
  loginCounsellor: (email: string, token?: string) => void;
  setCounsellorClass: (className: string) => void;
  logout: () => void;
  setupFirebase: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      userType: null,
      studentId: null,
      counsellorEmail: null,
      counsellorClass: null,
      googleAccessToken: null,
      loginStudent: (studentId) => {
        // Sign out of any lingering Firebase session to prevent background state overrides
        signOut(auth).catch(() => {});
        set({ userType: 'student', studentId, counsellorEmail: null, counsellorClass: null, googleAccessToken: null });
      },
      loginCounsellor: (email, token) => set((state) => ({ userType: 'counsellor', counsellorEmail: email, studentId: null, counsellorClass: null, googleAccessToken: token || state.googleAccessToken })),
      setCounsellorClass: (className) => set({ counsellorClass: className }),
      logout: () => {
        if (get().userType === 'counsellor') {
          signOut(auth).catch(() => {});
        }
        set({ userType: null, studentId: null, counsellorEmail: null, counsellorClass: null, googleAccessToken: null });
      },
      setupFirebase: () => {
        onAuthStateChanged(auth, (user) => {
          if (user && user.email) {
            // Only auto-login as counsellor if we are not actively logged in as a student.
            // This prevents a background Firebase token refresh from wiping the student session.
            if (get().userType !== 'student') {
              set({ userType: 'counsellor', counsellorEmail: user.email, studentId: null });
            }
          } else {
            // If Firebase auth is logged out, but we are a counsellor, logout.
            // If we are a student, we don't care about Firebase auth state.
            if (get().userType === 'counsellor') {
              set({ userType: null, counsellorEmail: null, counsellorClass: null, googleAccessToken: null });
            }
          }
        });
      }
    }),
    {
      name: 'serene-auth-storage',
    }
  )
);
