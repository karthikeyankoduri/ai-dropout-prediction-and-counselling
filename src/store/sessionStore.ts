import { create } from 'zustand';
import { db } from '@/src/lib/firebase';
import { collection, doc, setDoc, getDocs, deleteDoc, updateDoc, query, where } from 'firebase/firestore';
import { useAuthStore } from './authStore';

export interface Session {
  id: string;
  student: string;
  date: string; // YYYY-MM-DD
  time: string;
  end: string;
  type: string;
  virtual: boolean;
  status: 'Upcoming' | 'Completed';
  meetLink?: string;
  className?: string;
}

interface SessionStore {
  sessions: Session[];
  fetchSessions: () => Promise<void>;
  addSession: (session: Session) => Promise<void>;
  markCompleted: (id: string) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
}

export const useSessionStore = create<SessionStore>()((set, get) => ({
  sessions: [],
  fetchSessions: async () => {
    try {
      const currentClass = useAuthStore.getState().counsellorClass;
      if (!currentClass) {
        set({ sessions: [] });
        return;
      }
      const q = query(collection(db, 'counselling_sessions'), where('className', '==', currentClass));
      const querySnapshot = await getDocs(q);
      const fetched: Session[] = [];
      querySnapshot.forEach((doc) => {
        fetched.push(doc.data() as Session);
      });
      set({ sessions: fetched });
    } catch (err) {
      console.error("Failed to fetch sessions:", err);
    }
  },
  addSession: async (session) => {
    try {
      const currentClass = useAuthStore.getState().counsellorClass;
      if (!currentClass) return;
      
      const sessionWithClass = { ...session, className: currentClass };
      await setDoc(doc(db, 'counselling_sessions', session.id), sessionWithClass);
      set((state) => ({ sessions: [...state.sessions, sessionWithClass] }));
    } catch (err) {
      console.error("Failed to add session:", err);
    }
  },
  markCompleted: async (id) => {
    try {
      await updateDoc(doc(db, 'counselling_sessions', id), { status: 'Completed' });
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s.id === id ? { ...s, status: 'Completed' } : s
        ),
      }));
    } catch (err) {
      console.error("Failed to update session:", err);
    }
  },
  deleteSession: async (id) => {
    try {
      await deleteDoc(doc(db, 'counselling_sessions', id));
      set((state) => ({
        sessions: state.sessions.filter((s) => s.id !== id),
      }));
    } catch (err) {
      console.error("Failed to delete session:", err);
    }
  }
}));
