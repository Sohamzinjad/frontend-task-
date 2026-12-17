import { describe, expect, it } from 'vitest';
import { createSeedState, daysFromNow } from '../data/seed';
import {
  getAdminAssignments,
  getAssignedStudentIds,
  getCompletion,
  getDueLabel,
  getStatus,
  getStudentAssignments,
  getStudentProgress,
  isOverdue,
} from './assignmentSelectors';

describe('assignmentSelectors', () => {
  it('resolves assigned student IDs and filters student/admin visibility', () => {
    const state = createSeedState();

    const allAssign = state.assignments.find((a) => a.assignedTo === 'all')!;
    const subsetAssign = state.assignments.find((a) => Array.isArray(a.assignedTo))!;

    expect(getAssignedStudentIds(allAssign, state.users)).toEqual([
      'student-1',
      'student-2',
      'student-3',
      'student-4',
      'student-5',
    ]);
    expect(getAssignedStudentIds(subsetAssign, state.users)).toEqual(subsetAssign.assignedTo);

    const admin1Assignments = getAdminAssignments(state, 'admin-1');
    expect(admin1Assignments.length).toBe(3);
    expect(admin1Assignments.every((a) => a.createdBy === 'admin-1')).toBe(true);

    const student1Assignments = getStudentAssignments(state, 'student-1');
    expect(student1Assignments.map((a) => a.id)).not.toContain('assign-5');
    expect(student1Assignments.map((a) => a.id)).toContain('assign-3');
  });

  it('computes student progress and assignment completion accurately', () => {
    const state = createSeedState();

    // student-1 is assigned to assign-1,2,3,4,6 (5 total) and pre-submitted assign-1,2,4 (3 submitted)
    expect(getStatus(state, 'assign-1', 'student-1')).toBe('submitted');
    expect(getStatus(state, 'assign-3', 'student-1')).toBe('pending');
    expect(getStudentProgress(state, 'student-1')).toEqual({
      submitted: 3,
      total: 5,
      percent: 60,
    });

    const assign1 = state.assignments.find((a) => a.id === 'assign-1')!;
    // assign-1 is assigned to 'all' (5 students) and submitted by student-1,2,3 (3 submitted)
    expect(getCompletion(state, assign1)).toEqual({
      submitted: 3,
      total: 5,
      percent: 60,
    });
  });

  it('evaluates overdue status and human-readable due labels', () => {
    const now = new Date();
    const pastDue = { dueDate: daysFromNow(-1) };
    const dueToday = { dueDate: daysFromNow(0) };
    const dueInTwo = { dueDate: daysFromNow(2) };

    expect(isOverdue(pastDue, 'pending', now)).toBe(true);
    expect(isOverdue(pastDue, 'submitted', now)).toBe(false);
    expect(isOverdue(dueToday, 'pending', now)).toBe(false);

    expect(getDueLabel(dueToday.dueDate, now)).toBe('Due today');
    expect(getDueLabel(dueInTwo.dueDate, now)).toBe('Due in 2 days');
    expect(getDueLabel(pastDue.dueDate, now)).toBe('Overdue by 1 day');
  });
});
