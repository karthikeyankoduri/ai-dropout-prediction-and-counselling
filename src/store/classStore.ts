import { create } from 'zustand';
import { useCsvStore } from './csvStore';
import { useStudentStore } from './studentStore';
import { db } from '@/src/lib/firebase';
import { collection, doc, setDoc, getDocs, query, where, deleteDoc, writeBatch } from 'firebase/firestore';

export interface ClassData {
  id: string;
  name: string;
  counsellor_email: string;
  created_at?: string;
}

interface ClassStore {
  classes: ClassData[];
  fetchClasses: (counsellorEmail: string) => Promise<void>;
  createClass: (name: string, counsellorEmail: string) => Promise<ClassData | null>;
  deleteClass: (id: string, className?: string) => Promise<void>;
}

export const useClassStore = create<ClassStore>()((set, get) => ({
  classes: [],
  fetchClasses: async (counsellorEmail) => {
    try {
      const q = query(collection(db, 'classes'), where('counsellor_email', '==', counsellorEmail));
      const querySnapshot = await getDocs(q);
      const fetched: ClassData[] = [];
      querySnapshot.forEach((doc) => {
        fetched.push(doc.data() as ClassData);
      });
      // Sort by creation date
      fetched.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
      set({ classes: fetched });
    } catch (err) {
      console.error("Failed to fetch classes:", err);
    }
  },
  createClass: async (name, counsellorEmail) => {
    try {
      const newClass: ClassData = {
        id: crypto.randomUUID(),
        name,
        counsellor_email: counsellorEmail,
        created_at: new Date().toISOString(),
      };
      
      await setDoc(doc(db, 'classes', newClass.id), newClass);
      set((state) => ({ classes: [newClass, ...state.classes] }));
      return newClass;
    } catch (err) {
      console.error("Failed to create class:", err);
      return null;
    }
  },
  deleteClass: async (id, className) => {
    try {
      await deleteDoc(doc(db, 'classes', id));
      set((state) => ({ classes: state.classes.filter(c => c.id !== id) }));
      
      if (className) {
        let currentBatch = writeBatch(db);
        let operationCount = 0;

        const commitBatchIfNeeded = async () => {
          if (operationCount >= 400) {
            await currentBatch.commit();
            currentBatch = writeBatch(db);
            operationCount = 0;
          }
        };

        const addDelete = async (ref: any) => {
          currentBatch.delete(ref);
          operationCount++;
          await commitBatchIfNeeded();
        };

        // 1. Delete from raw students_data & collect IDs
        const qData = query(collection(db, 'students_data'), where('class_name', '==', className));
        const snapData = await getDocs(qData);
        
        const studentIds: string[] = [];
        for (const d of snapData.docs) {
          const data = d.data();
          if (data.student_id) studentIds.push(data.student_id);
          else if (data.studentId) studentIds.push(data.studentId);
          await addDelete(d.ref);
        }

        // 2. Delete from ML processed students & collect any missing IDs
        const qStudents = query(collection(db, 'students'), where('program', '==', className));
        const snapStudents = await getDocs(qStudents);
        for (const d of snapStudents.docs) {
          const data = d.data();
          if (data.id && !studentIds.includes(data.id)) studentIds.push(data.id);
          await addDelete(d.ref);
        }

        // 3. Delete from all related collections
        if (studentIds.length > 0) {
          const chunkArray = (arr: any[], size: number) => {
            return arr.length ? [arr.slice(0, size), ...chunkArray(arr.slice(size), size)] : [];
          };
          const chunks = chunkArray(studentIds, 30); // Firestore 'in' limit is 30
          
          for (const chunk of chunks) {
             const collectionsToClean = [
               { name: 'study_tasks', field: 'studentId' },
               { name: 'study_goals', field: 'studentId' },
               { name: 'academic_resources', field: 'studentId' },
               { name: 'scholarships', field: 'studentId' },
               { name: 'notifications', field: 'recipient' },
               { name: 'chat_messages', field: 'student_id' }
             ];

             // Delete counselling sessions associated with this class
             const qSessions = query(collection(db, 'counselling_sessions'), where('className', '==', className));
             const snapSessions = await getDocs(qSessions);
             for (const d of snapSessions.docs) {
               await addDelete(d.ref);
             }

             for (const col of collectionsToClean) {
               const snap = await getDocs(query(collection(db, col.name), where(col.field, 'in', chunk)));
               for (const d of snap.docs) {
                 await addDelete(d.ref);
               }
             }
          }
        }

        if (operationCount > 0) {
          await currentBatch.commit();
        }
      }

      useCsvStore.getState().clearCsvData();
      useStudentStore.getState().clearStudents();
    } catch (err) {
      console.error("Failed to delete class:", err);
    }
  }
}));
