export type Role = 'student' | 'counsellor' | 'teacher' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
}

export type RiskLevel = 'safe' | 'at-risk' | 'high-risk';

export interface StudentStats {
  attendance: number; // percentage
  gpa: number;
  stressScore: number; // 0-100
  motivationScore: number; // 0-100
  dropoutRiskScore: number; // 0-100
  riskLevel: RiskLevel;
}

export interface StudentInfo extends User {
  role: 'student';
  grade: string;
  department: string;
  stats: StudentStats;
  lastInteraction: string;
}

export interface TeacherInfo extends User {
  role: 'teacher';
  department: string;
}

export interface CounsellorInfo extends User {
  role: 'counsellor';
  specialization: string;
}
