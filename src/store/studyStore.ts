import { create } from 'zustand';
import { useAuthStore } from './authStore';
import { db } from '@/src/lib/firebase';
import { collection, doc, setDoc, getDocs, deleteDoc, updateDoc, query, where, writeBatch } from 'firebase/firestore';

export interface StudyTask {
  id: string;
  time: string;
  title: string;
  type: string;
  duration: string;
  completed: boolean;
  aiSuggested?: boolean;
}

export interface StudyGoal {
  id: string;
  title: string;
  progress: number;
}

interface StudyStore {
  schedule: StudyTask[];
  goals: StudyGoal[];
  currentStudentId: string | null;

  setSchedule: (schedule: StudyTask[]) => Promise<void>;
  addTask: (task: StudyTask) => void;
  toggleTaskCompletion: (id: string) => void;
  deleteTask: (id: string) => void;
  setGoals: (goals: StudyGoal[]) => void;
  addGoal: (goal: StudyGoal) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  deleteGoal: (id: string) => void;
  fetchTasks: () => Promise<void>;
  fetchGoals: () => Promise<void>;
}

export const useStudyStore = create<StudyStore>()((set, get) => ({
  schedule: [],
  goals: [],
  currentStudentId: null,

  setSchedule: async (schedule) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;
    
    try {
      const batch = writeBatch(db);
      schedule.forEach(task => {
        const docRef = doc(db, 'study_tasks', task.id);
        batch.set(docRef, { ...task, studentId });
      });
      await batch.commit();
      set({ schedule, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to set schedule:", err);
    }
  },
  addTask: async (task) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    const newTask = { ...task, id: crypto.randomUUID() };
    try {
      await setDoc(doc(db, 'study_tasks', newTask.id), { ...newTask, studentId });
      set((state) => ({ schedule: [...state.schedule, newTask] }));
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  },
  toggleTaskCompletion: async (id) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    const task = get().schedule.find(t => t.id === id);
    if (!task) return;

    try {
      await updateDoc(doc(db, 'study_tasks', id), { completed: !task.completed });
      set((state) => ({
        schedule: state.schedule.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      }));
    } catch (err) {
      console.error("Failed to toggle task:", err);
    }
  },
  deleteTask: async (id) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    try {
      await deleteDoc(doc(db, 'study_tasks', id));
      set((state) => ({
        schedule: state.schedule.filter(t => t.id !== id)
      }));
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  },
  setGoals: async (goals) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;
    
    try {
      const batch = writeBatch(db);
      goals.forEach(goal => {
        const docRef = doc(db, 'study_goals', goal.id);
        batch.set(docRef, { ...goal, studentId });
      });
      await batch.commit();
      set({ goals, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to set goals:", err);
    }
  },
  addGoal: async (goal) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    const newGoal = { ...goal, id: crypto.randomUUID() };
    try {
      await setDoc(doc(db, 'study_goals', newGoal.id), { ...newGoal, studentId });
      set((state) => ({ goals: [...state.goals, newGoal] }));
    } catch (err) {
      console.error("Failed to add goal:", err);
    }
  },
  updateGoalProgress: async (id, progress) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    try {
      await updateDoc(doc(db, 'study_goals', id), { progress });
      set((state) => ({
        goals: state.goals.map(g => g.id === id ? { ...g, progress } : g)
      }));
    } catch (err) {
      console.error("Failed to update goal:", err);
    }
  },
  deleteGoal: async (id) => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) return;

    try {
      await deleteDoc(doc(db, 'study_goals', id));
      set((state) => ({
        goals: state.goals.filter(g => g.id !== id)
      }));
    } catch (err) {
      console.error("Failed to delete goal:", err);
    }
  },
  fetchTasks: async () => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) {
       set({ schedule: [], currentStudentId: null });
       return;
    }
    
    try {
      const q = query(collection(db, 'study_tasks'), where('studentId', '==', studentId));
      const querySnapshot = await getDocs(q);
      const fetched: StudyTask[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetched.push({
          id: data.id,
          time: data.time,
          title: data.title,
          type: data.type,
          duration: data.duration,
          completed: data.completed,
          aiSuggested: data.aiSuggested
        });
      });
      set({ schedule: fetched, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  },
  fetchGoals: async () => {
    const studentId = useAuthStore.getState().studentId;
    if (!studentId) {
       set({ goals: [], currentStudentId: null });
       return;
    }
    
    try {
      const q = query(collection(db, 'study_goals'), where('studentId', '==', studentId));
      const querySnapshot = await getDocs(q);
      const fetched: StudyGoal[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetched.push({
          id: data.id,
          title: data.title,
          progress: data.progress
        });
      });
      set({ goals: fetched, currentStudentId: studentId });
    } catch (err) {
      console.error("Failed to fetch goals:", err);
    }
  }
}));
