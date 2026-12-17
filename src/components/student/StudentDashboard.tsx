import { useApp } from '../../context/AppContext';
import {
  useAssignmentFilters,
  type DueFilter,
  type SortOption,
  type StatusFilter,
} from '../../hooks/useAssignmentFilters';
import { getStudentAssignments } from '../../selectors/assignmentSelectors';
import { EmptyState } from '../ui/EmptyState';
import { DashboardSkeleton } from '../ui/Skeleton';
import { AssignmentCard } from './AssignmentCard';
import { ProgressSummary } from './ProgressSummary';

export function StudentDashboard() {
  const { state, status, currentUser } = useApp();

  const studentId = currentUser?.id ?? '';
  const assignments = getStudentAssignments(state, studentId);

  const {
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
  } = useAssignmentFilters(assignments, state, studentId);

  if (status === 'loading') {
    return <DashboardSkeleton />;
  }

  if (!currentUser || currentUser.role !== 'student') {
    return null;
  }

  return (
    <div className="space-y-6">
      <ProgressSummary state={state} studentId={currentUser.id} />

      <section
        aria-label="Assignment filters"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="relative">
          <label htmlFor="assignment-search" className="sr-only">
            Search assignments
          </label>
          <input
            id="assignment-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search assignments..."
            className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          <label htmlFor="status-filter" className="sr-only">
            Filter by status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">Status: All</option>
            <option value="pending">Status: Pending</option>
            <option value="submitted">Status: Submitted</option>
            <option value="overdue">Status: Overdue</option>
          </select>
        </div>

        <div>
          <label htmlFor="due-filter" className="sr-only">
            Filter by due date
          </label>
          <select
            id="due-filter"
            value={dueFilter}
            onChange={(event) => setDueFilter(event.target.value as DueFilter)}
            className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">Due: All</option>
            <option value="overdue">Due: Overdue</option>
            <option value="today">Due: Today</option>
            <option value="upcoming">Due: Upcoming</option>
          </select>
        </div>

        <div>
          <label htmlFor="sort-order" className="sr-only">
            Sort assignments
          </label>
          <select
            id="sort-order"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="due-asc">Sort: Due soon</option>
            <option value="due-desc">Sort: Due late</option>
            <option value="title-asc">Sort: Title</option>
          </select>
        </div>
      </section>

      {assignments.length === 0 ? (
        <EmptyState
          title="No assignments yet"
          description="You don't have any assignments right now. New assignments from your instructors will show up here."
        />
      ) : filteredAssignments.length === 0 ? (
        <EmptyState
          title="No matching assignments"
          description="No assignments match your current search or filter selection."
          action={
            hasActiveFilters
              ? {
                  label: 'Clear filters',
                  onClick: clearFilters,
                }
              : undefined
          }
        />
      ) : (
        <section
          aria-label="Assignments"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {filteredAssignments.map((assignment) => {
            const submission = state.submissions.find(
              (sub) =>
                sub.assignmentId === assignment.id && sub.studentId === currentUser.id,
            );

            return (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                studentId={currentUser.id}
                submission={submission}
              />
            );
          })}
        </section>
      )}
    </div>
  );
}
