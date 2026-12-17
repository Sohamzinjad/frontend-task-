export type Role = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO string
  driveLink: string;
  createdBy: string; // admin id
  assignedTo: 'all' | string[]; // student ids
  createdAt: string;
}

export type SubmissionStatus = 'pending' | 'submitted';

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  submittedAt?: string;
}

export interface AppState {
  users: User[];
  assignments: Assignment[];
  submissions: Submission[];
  currentUserId: string | null;
  theme: 'light' | 'dark';
}
