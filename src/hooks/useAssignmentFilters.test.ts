import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seed';
import { getStudentAssignments } from '../selectors/assignmentSelectors';
import { useAssignmentFilters } from './useAssignmentFilters';

describe('useAssignmentFilters', () => {
  it('filters by search, status, due date, and sorts results', () => {
    const state = createSeedState();
    const assignments = getStudentAssignments(state, 'student-1');

    const { result } = renderHook(() =>
      useAssignmentFilters(assignments, state, 'student-1'),
    );

    expect(result.current.filteredAssignments).toHaveLength(5);

    act(() => {
      result.current.setSearch('system');
    });
    expect(result.current.filteredAssignments.map((a) => a.id)).toEqual(['assign-3']);
    expect(result.current.hasActiveFilters).toBe(true);

    act(() => {
      result.current.clearFilters();
    });
    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.filteredAssignments).toHaveLength(5);

    act(() => {
      result.current.setStatusFilter('submitted');
    });
    expect(result.current.filteredAssignments.map((a) => a.id)).toEqual([
      'assign-1',
      'assign-2',
      'assign-4',
    ]);

    act(() => {
      result.current.setStatusFilter('all');
      result.current.setDueFilter('today');
    });
    expect(result.current.filteredAssignments.map((a) => a.id)).toEqual(['assign-2']);

    act(() => {
      result.current.clearFilters();
      result.current.setSortBy('title-asc');
    });
    const titles = result.current.filteredAssignments.map((a) => a.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
  });
});
