import { useCallback, useMemo, useState } from 'react';
import { getDueLabel, getStatus, isOverdue } from '../selectors/assignmentSelectors';
import type { AppState, Assignment } from '../types';

export type StatusFilter = 'all' | 'pending' | 'submitted' | 'overdue';
export type DueFilter = 'all' | 'overdue' | 'today' | 'upcoming';
export type SortOption = 'due-asc' | 'due-desc' | 'title-asc';

export interface UseAssignmentFiltersResult {
  search: string;
  setSearch: (value: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (value: StatusFilter) => void;
  dueFilter: DueFilter;
  setDueFilter: (value: DueFilter) => void;
  sortBy: SortOption;
  setSortBy: (value: SortOption) => void;
  filteredAssignments: Assignment[];
  hasActiveFilters: boolean;
  clearFilters: () => void;
}

export function useAssignmentFilters(
  assignments: Assignment[],
  state: AppState,
  studentId: string,
): UseAssignmentFiltersResult {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dueFilter, setDueFilter] = useState<DueFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due-asc');

  const clearFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('all');
    setDueFilter('all');
  }, []);

  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'all' || dueFilter !== 'all';

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = assignments.filter((assignment) => {
      if (query && !assignment.title.toLowerCase().includes(query)) {
        return false;
      }

      const submissionStatus = getStatus(state, assignment.id, studentId);
      const overdue = isOverdue(assignment, submissionStatus);

      if (statusFilter === 'submitted' && submissionStatus !== 'submitted') return false;
      if (statusFilter === 'pending' && submissionStatus !== 'pending') return false;
      if (statusFilter === 'overdue' && !overdue) return false;

      if (dueFilter !== 'all') {
        const dueLabel = getDueLabel(assignment.dueDate);
        if (dueFilter === 'overdue' && !dueLabel.startsWith('Overdue')) return false;
        if (dueFilter === 'today' && dueLabel !== 'Due today') return false;
        if (dueFilter === 'upcoming' && !dueLabel.startsWith('Due in')) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      const timeA = new Date(a.dueDate).getTime();
      const timeB = new Date(b.dueDate).getTime();
      return sortBy === 'due-asc' ? timeA - timeB : timeB - timeA;
    });
  }, [assignments, state, studentId, search, statusFilter, dueFilter, sortBy]);

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    dueFilter,
    setDueFilter,
    sortBy,
    setSortBy,
    filteredAssignments,
    hasActiveFilters,
    clearFilters,
  };
}
