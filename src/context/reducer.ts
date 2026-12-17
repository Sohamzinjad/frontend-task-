import { createSeedState } from '../data/seed';
import { getAssignedStudentIds } from '../selectors/assignmentSelectors';
import type { AppState, Assignment, Submission } from '../types';

export interface CreateAssignmentInput {
  id?: string;
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  createdBy: string;
  assignedTo: 'all' | string[];
  createdAt?: string;
}

export type UpdateAssignmentInput = Partial<
  Pick<Assignment, 'title' | 'description' | 'dueDate' | 'driveLink' | 'assignedTo'>
>;

export type AppAction =
  | { type: 'INIT'; payload: AppState }
  | { type: 'LOGIN'; payload: { userId: string } }
  | { type: 'LOGOUT' }
  | { type: 'SUBMIT_ASSIGNMENT'; payload: { assignmentId: string; studentId: string } }
  | { type: 'CREATE_ASSIGNMENT'; payload: CreateAssignmentInput }
  | { type: 'UPDATE_ASSIGNMENT'; payload: { id: string; updates: UpdateAssignmentInput } }
  | { type: 'DELETE_ASSIGNMENT'; payload: { assignmentId: string } }
  | { type: 'TOGGLE_THEME' }
  | { type: 'RESET_DEMO'; payload?: AppState };

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeAudience(assignedTo: 'all' | string[]): 'all' | string[] {
  if (assignedTo === 'all') return 'all';
  return Array.from(new Set(assignedTo));
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'INIT':
      return action.payload;

    case 'LOGIN': {
      const exists = state.users.some((user) => user.id === action.payload.userId);
      if (!exists) return state;
      return { ...state, currentUserId: action.payload.userId };
    }

    case 'LOGOUT':
      return { ...state, currentUserId: null };

    case 'SUBMIT_ASSIGNMENT': {
      const { assignmentId, studentId } = action.payload;
      if (state.currentUserId !== studentId) return state;

      const currentUser = state.users.find((user) => user.id === studentId);
      if (!currentUser || currentUser.role !== 'student') return state;

      const assignment = state.assignments.find((item) => item.id === assignmentId);
      if (!assignment) return state;

      const assignedIds = getAssignedStudentIds(assignment, state.users);
      if (!assignedIds.includes(studentId)) return state;

      const nowIso = new Date().toISOString();
      const existingIndex = state.submissions.findIndex(
        (sub) => sub.assignmentId === assignmentId && sub.studentId === studentId,
      );

      if (existingIndex === -1) {
        const newSubmission: Submission = {
          id: generateId('sub'),
          assignmentId,
          studentId,
          status: 'submitted',
          submittedAt: nowIso,
        };
        return {
          ...state,
          submissions: [...state.submissions, newSubmission],
        };
      }

      const existing = state.submissions[existingIndex];
      if (existing.status === 'submitted') return state;

      const updatedSubmissions = state.submissions.map((sub, index) =>
        index === existingIndex
          ? { ...sub, status: 'submitted' as const, submittedAt: nowIso }
          : sub,
      );

      return { ...state, submissions: updatedSubmissions };
    }

    case 'CREATE_ASSIGNMENT': {
      const { payload } = action;
      const newAssignment: Assignment = {
        id: payload.id ?? generateId('assign'),
        title: payload.title,
        description: payload.description,
        dueDate: payload.dueDate,
        driveLink: payload.driveLink,
        createdBy: payload.createdBy,
        assignedTo: normalizeAudience(payload.assignedTo),
        createdAt: payload.createdAt ?? new Date().toISOString(),
      };

      const assignedStudentIds = getAssignedStudentIds(newAssignment, state.users);
      const newSubmissions: Submission[] = assignedStudentIds.map((studentId) => ({
        id: generateId('sub'),
        assignmentId: newAssignment.id,
        studentId,
        status: 'pending',
      }));

      return {
        ...state,
        assignments: [newAssignment, ...state.assignments],
        submissions: [...state.submissions, ...newSubmissions],
      };
    }

    case 'UPDATE_ASSIGNMENT': {
      const { id, updates } = action.payload;
      const existing = state.assignments.find((item) => item.id === id);
      if (!existing) return state;

      const updatedAssignment: Assignment = {
        ...existing,
        ...updates,
        assignedTo:
          updates.assignedTo !== undefined
            ? normalizeAudience(updates.assignedTo)
            : existing.assignedTo,
      };

      const targetIds = new Set(getAssignedStudentIds(updatedAssignment, state.users));
      const keptSubmissions = state.submissions.filter(
        (sub) => sub.assignmentId !== id || targetIds.has(sub.studentId),
      );

      const existingStudentIds = new Set(
        keptSubmissions
          .filter((sub) => sub.assignmentId === id)
          .map((sub) => sub.studentId),
      );

      const addedSubmissions: Submission[] = [];
      for (const studentId of targetIds) {
        if (!existingStudentIds.has(studentId)) {
          addedSubmissions.push({
            id: generateId('sub'),
            assignmentId: id,
            studentId,
            status: 'pending',
          });
        }
      }

      return {
        ...state,
        assignments: state.assignments.map((item) =>
          item.id === id ? updatedAssignment : item,
        ),
        submissions: [...keptSubmissions, ...addedSubmissions],
      };
    }

    case 'DELETE_ASSIGNMENT': {
      const { assignmentId } = action.payload;
      return {
        ...state,
        assignments: state.assignments.filter((item) => item.id !== assignmentId),
        submissions: state.submissions.filter((sub) => sub.assignmentId !== assignmentId),
      };
    }

    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'light' ? 'dark' : 'light',
      };

    case 'RESET_DEMO':
      return action.payload ?? createSeedState();

    default:
      return state;
  }
}
