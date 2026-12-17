import type { AppState, Assignment, SubmissionStatus, User } from '../types';

export interface ProgressSummary {
  submitted: number;
  total: number;
  percent: number;
}

const MS_PER_DAY = 86_400_000;

function computeProgress(submitted: number, total: number): ProgressSummary {
  return {
    submitted,
    total,
    percent: total === 0 ? 0 : Math.round((submitted / total) * 100),
  };
}

function parseDueDate(dueDate: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    const [year, month, day] = dueDate.split('-').map(Number);
    return new Date(year, month - 1, day, 23, 59, 59, 999);
  }
  return new Date(dueDate);
}

export function getAssignedStudentIds(
  assignment: Pick<Assignment, 'assignedTo'>,
  users: User[],
): string[] {
  if (assignment.assignedTo === 'all') {
    return users.filter((user) => user.role === 'student').map((user) => user.id);
  }
  return assignment.assignedTo;
}

export function getStudentAssignments(state: AppState, studentId: string): Assignment[] {
  return state.assignments.filter(
    (assignment) =>
      assignment.assignedTo === 'all' || assignment.assignedTo.includes(studentId),
  );
}

export function getAdminAssignments(state: AppState, adminId: string): Assignment[] {
  return state.assignments.filter((assignment) => assignment.createdBy === adminId);
}

export function getStatus(
  state: AppState,
  assignmentId: string,
  studentId: string,
): SubmissionStatus {
  const submission = state.submissions.find(
    (sub) => sub.assignmentId === assignmentId && sub.studentId === studentId,
  );
  return submission?.status ?? 'pending';
}

export function getStudentProgress(state: AppState, studentId: string): ProgressSummary {
  const assignments = getStudentAssignments(state, studentId);
  const submitted = assignments.filter(
    (assignment) => getStatus(state, assignment.id, studentId) === 'submitted',
  ).length;
  return computeProgress(submitted, assignments.length);
}

export function getCompletion(state: AppState, assignment: Assignment): ProgressSummary {
  const assignedIds = getAssignedStudentIds(assignment, state.users);
  const submitted = assignedIds.filter(
    (studentId) => getStatus(state, assignment.id, studentId) === 'submitted',
  ).length;
  return computeProgress(submitted, assignedIds.length);
}

export function isOverdue(
  assignment: Pick<Assignment, 'dueDate'>,
  status: SubmissionStatus,
  now: Date = new Date(),
): boolean {
  if (status === 'submitted') return false;
  const due = parseDueDate(assignment.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < now.getTime();
}

export function getDueLabel(dueDate: string, now: Date = new Date()): string {
  const due = parseDueDate(dueDate);
  if (Number.isNaN(due.getTime())) return 'Invalid due date';

  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((startOfDue.getTime() - startOfToday.getTime()) / MS_PER_DAY);

  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due in 1 day';
  if (diffDays > 1) return `Due in ${diffDays} days`;
  if (diffDays === -1) return 'Overdue by 1 day';
  return `Overdue by ${Math.abs(diffDays)} days`;
}
