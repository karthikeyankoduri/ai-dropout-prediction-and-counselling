import { create } from 'zustand';
import { useAuthStore } from './authStore';
import { db } from '@/src/lib/firebase';
import { collection, doc, getDocs, query, where, writeBatch } from 'firebase/firestore';

export interface AcademicResource {
  id: string;
  title: string;
  type: string; // e.g. "PDF", "Video", "Website", "Course"
  link: string; // The URL
  subject: string;
  duration: string;
  aiRecommended: boolean;
}

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  amount: string;
  deadline: string;
  match: number;
  type: string;
  link: string; // The URL to apply
}

interface DiscoveryStore {
  resources: AcademicResource[];
  scholarships: Scholarship[];
  currentStudentId: string | null;

  setResources: (resources: AcademicResource[]) => Promise<void>;
  setScholarships: (scholarships: Scholarship[]) => Promise<void>;
  fetchResources: () => Promise<void>;
  fetchScholarships: () => Promise<void>;
}

export const useDiscoveryStore = create<DiscoveryStore>()((set, get) => ({
  resources: [],
  scholarships: [],
  currentStudentId: null,

  setResources: async (resources) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    try {
      const batch = writeBatch(db);
      resources.forEach(res => {
        const docRef = doc(db, 'academic_resources', res.id);
        batch.set(docRef, { ...res, studentId });
      });
      await batch.commit();
      set({ resources, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to set resources:", err);
    }
  },
  setScholarships: async (scholarships) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    try {
      const batch = writeBatch(db);
      scholarships.forEach(schol => {
        const docRef = doc(db, 'scholarships', schol.id);
        batch.set(docRef, { ...schol, studentId });
      });
      await batch.commit();
      set({ scholarships, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to set scholarships:", err);
    }
  },
  fetchResources: async () => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) {
      set({ resources: [], currentStudentId: null });
      return;
    }

    try {
      const q = query(collection(db, 'academic_resources'), where('studentId', '==', studentId));
      const querySnapshot = await getDocs(q);
      const fetched: AcademicResource[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetched.push({
          id: data.id,
          title: data.title,
          type: data.type,
          link: data.link,
          subject: data.subject,
          duration: data.duration,
          aiRecommended: data.aiRecommended
        });
      });
      set({ resources: fetched, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to fetch resources:", err);
    }
  },
  fetchScholarships: async () => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) {
      set({ scholarships: [], currentStudentId: null });
      return;
    }

    try {
      const q = query(collection(db, 'scholarships'), where('studentId', '==', studentId));
      const querySnapshot = await getDocs(q);
      const fetched: Scholarship[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetched.push({
          id: data.id,
          title: data.title,
          provider: data.provider,
          amount: data.amount,
          deadline: data.deadline,
          match: data.match,
          type: data.type,
          link: data.link
        });
      });
      set({ scholarships: fetched, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to fetch scholarships:", err);
    }
  }
}));
