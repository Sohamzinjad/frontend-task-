import { useState } from 'react';
import {
  getAssignedStudentIds,
  getCompletion,
  getDueLabel,
} from '../../selectors/assignmentSelectors';
import type { AppState, Assignment } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { Badge } from '../ui/Badge';
import { CompletionBar } from './CompletionBar';
import { SubmissionTable } from './SubmissionTable';

interface AssignmentListProps {
  assignments: Assignment[];
  state: AppState;
  onEdit: (assignment: Assignment) => void;
  onDelete: (assignment: Assignment) => void;
}

export function AssignmentList({
  assignments,
  state,
  onEdit,
  onDelete,
}: AssignmentListProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpand = (assignmentId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(assignmentId)) {
        next.delete(assignmentId);
      } else {
        next.add(assignmentId);
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {assignments.map((assignment) => {
        const isExpanded = expandedIds.has(assignment.id);
        const completion = getCompletion(state, assignment);
        const assignedIds = getAssignedStudentIds(assignment, state.users);
        const audienceLabel =
          assignment.assignedTo === 'all'
            ? 'All students'
            : `${assignedIds.length} ${assignedIds.length === 1 ? 'student' : 'students'}`;

        return (
          <article
            key={assignment.id}
            className="animate-in rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {assignment.title}
                  </h3>
                  <Badge variant={assignment.assignedTo === 'all' ? 'brand' : 'neutral'}>
                    {audienceLabel}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>Due {formatDisplayDate(assignment.dueDate)}</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {getDueLabel(assignment.dueDate)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:w-1/2 lg:justify-end">
                <div className="min-w-0 flex-1 sm:max-w-xs">
                  <CompletionBar
                    submitted={completion.submitted}
                    total={completion.total}
                    percent={completion.percent}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(assignment.id)}
                    className="min-h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {isExpanded ? 'Hide submissions' : 'Submissions'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onEdit(assignment)}
                    className="min-h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(assignment)}
                    className="min-h-10 rounded-lg border border-rose-200 bg-rose-50 px-3.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>

            {isExpanded ? (
              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <SubmissionTable assignment={assignment} state={state} />
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
