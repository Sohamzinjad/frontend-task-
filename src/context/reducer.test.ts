import { describe, expect, it } from 'vitest';
import { createSeedState, daysFromNow } from '../data/seed';
import { getStatus } from '../selectors/assignmentSelectors';
import { appReducer } from './reducer';

describe('appReducer', () => {
  it('creates an assignment and pending submissions for every assigned student', () => {
    const state = createSeedState();
    const next = appReducer(state, {
      type: 'CREATE_ASSIGNMENT',
      payload: {
        id: 'assign-new',
        title: 'GraphQL Basics',
        description: 'Write schema and queries',
        dueDate: daysFromNow(3),
        driveLink: 'https://drive.google.com/drive/folders/graphql',
        createdBy: 'admin-1',
        assignedTo: 'all',
      },
    });

    expect(next.assignments[0].id).toBe('assign-new');
    const createdSubs = next.submissions.filter((s) => s.assignmentId === 'assign-new');
    expect(createdSubs).toHaveLength(5);
    expect(createdSubs.every((s) => s.status === 'pending')).toBe(true);
  });

  it('reconciles submissions on UPDATE_ASSIGNMENT while preserving existing ones', () => {
    const state = createSeedState();
    // assign-3 initially assigned to student-1 (pending), student-2 (submitted), student-3 (pending)
    const next = appReducer(state, {
      type: 'UPDATE_ASSIGNMENT',
      payload: {
        id: 'assign-3',
        updates: {
          assignedTo: ['student-2', 'student-4'],
        },
      },
    });

    const subs = next.submissions.filter((s) => s.assignmentId === 'assign-3');
    expect(subs.map((s) => s.studentId).sort()).toEqual(['student-2', 'student-4']);
    expect(getStatus(next, 'assign-3', 'student-2')).toBe('submitted');
    expect(getStatus(next, 'assign-3', 'student-4')).toBe('pending');
  });

  it('removes assignment and its submissions on DELETE_ASSIGNMENT', () => {
    const state = createSeedState();
    const next = appReducer(state, {
      type: 'DELETE_ASSIGNMENT',
      payload: { assignmentId: 'assign-1' },
    });

    expect(next.assignments.some((a) => a.id === 'assign-1')).toBe(false);
    expect(next.submissions.some((s) => s.assignmentId === 'assign-1')).toBe(false);
  });

  it('guards SUBMIT_ASSIGNMENT so only the logged-in assigned student can submit', () => {
    const seed = createSeedState();

    // Blocked when logged out
    const whenLoggedOut = appReducer(seed, {
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: 'assign-3', studentId: 'student-1' },
    });
    expect(getStatus(whenLoggedOut, 'assign-3', 'student-1')).toBe('pending');

    // Blocked when logged in as a different student
    const asOtherStudent = appReducer(seed, {
      type: 'LOGIN',
      payload: { userId: 'student-2' },
    });
    const spoofAttempt = appReducer(asOtherStudent, {
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: 'assign-3', studentId: 'student-1' },
    });
    expect(getStatus(spoofAttempt, 'assign-3', 'student-1')).toBe('pending');

    // Allowed when logged in as student-1
    const asStudent1 = appReducer(seed, {
      type: 'LOGIN',
      payload: { userId: 'student-1' },
    });
    const submitted = appReducer(asStudent1, {
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: 'assign-3', studentId: 'student-1' },
    });
    expect(getStatus(submitted, 'assign-3', 'student-1')).toBe('submitted');
    const subRow = submitted.submissions.find(
      (s) => s.assignmentId === 'assign-3' && s.studentId === 'student-1',
    );
    expect(subRow?.submittedAt).toBeTruthy();
  });

  it('toggles theme and resets demo state', () => {
    const seed = createSeedState();
    const darkLoggedIn = appReducer(
      appReducer(seed, { type: 'TOGGLE_THEME' }),
      { type: 'LOGIN', payload: { userId: 'admin-1' } },
    );
    expect(darkLoggedIn.theme).toBe('dark');
    expect(darkLoggedIn.currentUserId).toBe('admin-1');

    const reset = appReducer(darkLoggedIn, { type: 'RESET_DEMO' });
    expect(reset.theme).toBe('light');
    expect(reset.currentUserId).toBeNull();
    expect(reset.assignments).toHaveLength(seed.assignments.length);
  });
});
