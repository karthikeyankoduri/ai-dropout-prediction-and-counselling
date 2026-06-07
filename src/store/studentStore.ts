import { create } from 'zustand';
import { db } from '@/src/lib/firebase';
import { collection, doc, setDoc, getDocs, deleteDoc, updateDoc, query, where } from 'firebase/firestore';
import { useAuthStore } from './authStore';

export interface GlobalStudentData {
  id: string;
  name: string;
  risk: 'safe' | 'at-risk' | 'high-risk';
  gpa: number;
  attendance: string; // e.g. "85%"
  program: string;
  year: string;
  lastInteraction: string;
  stress: number; // 0-100
  trend: string; // e.g. "+0.5" or "Stable"
  riskScore: number; // 0-100 probability
  features: any; // Raw ML features
}

interface StudentStore {
  students: GlobalStudentData[];
  setStudents: (students: GlobalStudentData[]) => Promise<void>;
  addStudent: (student: GlobalStudentData) => Promise<void>;
  updateStudent: (id: string, data: Partial<GlobalStudentData>) => Promise<void>;
  clearStudents: () => Promise<void>;
  fetchStudents: () => Promise<void>;
}

export const useStudentStore = create<StudentStore>()((set, get) => ({
  students: [],
  setStudents: async (newStudents) => {
    try {
      // In a real app we might batch insert these
      const batchPromises = newStudents.map(student => {
        const safeId = String(student.id).replace(/[^a-zA-Z0-9-]/g, '_');
        return setDoc(doc(db, 'students', safeId), student);
      });
      await Promise.all(batchPromises);
      set((state) => ({ students: [...state.students, ...newStudents] }));
    } catch (err) {
      console.error("Failed to set students:", err);
    }
  },
  addStudent: async (student) => {
    try {
      const safeId = String(student.id).replace(/[^a-zA-Z0-9-]/g, '_');
      await setDoc(doc(db, 'students', safeId), student);
      set((state) => ({ students: [...state.students, student] }));
    } catch (err) {
      console.error("Failed to add student:", err);
    }
  },
  updateStudent: async (id, data) => {
    try {
      await updateDoc(doc(db, 'students', id), data as any);
      set((state) => ({
        students: state.students.map(s => s.id === id ? { ...s, ...data } : s)
      }));
    } catch (err) {
      console.error("Failed to update student:", err);
    }
  },
  clearStudents: async () => {
    // Note: We might want to clear from db too depending on requirements, but for safety just clear state
    set({ students: [] });
  },
  fetchStudents: async () => {
    try {
      const counsellorClass = useAuthStore.getState().counsellorClass;
      if (!counsellorClass) {
        set({ students: [] });
        return;
      }
      const q = query(collection(db, 'students'), where('program', '==', counsellorClass));
      const querySnapshot = await getDocs(q);
      const fetched: GlobalStudentData[] = [];
      querySnapshot.forEach((doc) => {
        fetched.push(doc.data() as GlobalStudentData);
      });
      set({ students: fetched });
    } catch (err) {
      console.error("Failed to fetch students:", err);
    }
  }
}));
