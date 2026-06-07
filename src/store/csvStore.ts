import { create } from 'zustand';

export interface CSVStudentData {
  studentId: string;
  name: string;
  class: string;
  year: string;
  subject1: number;
  subject2: number;
  subject3: number;
  subject4: number;
  subject5: number;
  cgpa: number;
  assignmentsSubmitted: number;
  [key: string]: any; // Allow extra fields
}

interface CsvStore {
  csvData: CSVStudentData[];
  setCsvData: (data: CSVStudentData[]) => void;
  clearCsvData: () => void;
}

export const useCsvStore = create<CsvStore>((set) => ({
  csvData: [],
  setCsvData: (data) => set({ csvData: data }),
  clearCsvData: () => set({ csvData: [] }),
}));
