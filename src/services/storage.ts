import type { AppState, Assignment, Submission, User } from '../types';

const KEY = 'joineazy:v1';
const STORAGE_VERSION = 1;

interface StoredPayload {
  version: number;
  data: AppState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isValidUser(value: unknown): value is User {
  if (!isRecord(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    (value.role === 'student' || value.role === 'admin')
  );
}

function isValidAssignment(value: unknown): value is Assignment {
  if (!isRecord(value)) return false;
  const validAudience =
    value.assignedTo === 'all' ||
    (Array.isArray(value.assignedTo) && value.assignedTo.every((id) => typeof id === 'string'));

  return (
    isNonEmptyString(value.id) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.dueDate === 'string' &&
    typeof value.driveLink === 'string' &&
    isNonEmptyString(value.createdBy) &&
    validAudience &&
    typeof value.createdAt === 'string'
  );
}

function isValidSubmission(value: unknown): value is Submission {
  if (!isRecord(value)) return false;
  const validStatus = value.status === 'pending' || value.status === 'submitted';
  const validSubmittedAt = value.submittedAt === undefined || typeof value.submittedAt === 'string';

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.assignmentId) &&
    isNonEmptyString(value.studentId) &&
    validStatus &&
    validSubmittedAt
  );
}

function isValidAppState(value: unknown): value is AppState {
  if (!isRecord(value)) return false;
  const validCurrentUser =
    value.currentUserId === null || typeof value.currentUserId === 'string';
  const validTheme = value.theme === 'light' || value.theme === 'dark';

  return (
    Array.isArray(value.users) &&
    value.users.every(isValidUser) &&
    Array.isArray(value.assignments) &&
    value.assignments.every(isValidAssignment) &&
    Array.isArray(value.submissions) &&
    value.submissions.every(isValidSubmission) &&
    validCurrentUser &&
    validTheme
  );
}

export const loadState = (): AppState | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== STORAGE_VERSION || !isValidAppState(parsed.data)) {
      clearState();
      return null;
    }

    return parsed.data;
  } catch {
    clearState();
    return null;
  }
};

export const saveState = (state: AppState): void => {
  try {
    const payload: StoredPayload = {
      version: STORAGE_VERSION,
      data: state,
    };
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    /* Ignore storage quota or private-browsing errors */
  }
};

export const clearState = (): void => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* Ignore storage access errors */
  }
};
