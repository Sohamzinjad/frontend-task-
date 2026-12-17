import clsx from 'clsx';
import { getDueLabel, isOverdue } from '../../selectors/assignmentSelectors';
import type { Assignment, Submission } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { Badge } from '../ui/Badge';
import { SubmitConfirmFlow } from './SubmitConfirmFlow';

interface AssignmentCardProps {
  assignment: Assignment;
  studentId: string;
  submission?: Submission;
}

export function AssignmentCard({ assignment, studentId, submission }: AssignmentCardProps) {
  const status = submission?.status ?? 'pending';
  const overdue = isOverdue(assignment, status);
  const dueLabel = getDueLabel(assignment.dueDate);
  const formattedDue = formatDisplayDate(assignment.dueDate);

  const badgeVariant =
    status === 'submitted' ? 'submitted' : overdue ? 'overdue' : 'pending';
  const badgeText =
    status === 'submitted' ? 'Submitted' : overdue ? 'Overdue' : 'Pending';

  return (
    <article
      className={clsx(
        'animate-in flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-sm dark:border-slate-800 dark:bg-slate-900',
        overdue && 'border-l-4 border-l-rose-500 dark:border-l-rose-500',
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {assignment.title}
          </h3>
          <Badge variant={badgeVariant} className="shrink-0">
            {badgeText}
          </Badge>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {assignment.description}
        </p>
      </div>

      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Due {formattedDue}</span>
          <span
            className={clsx(
              'font-medium',
              overdue
                ? 'text-rose-600 dark:text-rose-400'
                : status === 'submitted'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-700 dark:text-slate-300',
            )}
          >
            {dueLabel}
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>Open Drive link</span>
            <svg
              className="h-3.5 w-3.5 shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Zm7.25-1.25a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0V6.31l-5.47 5.47a.75.75 0 1 1-1.06-1.06l5.47-5.47h-2.69a.75.75 0 0 1-.75-.75Z"
                clipRule="evenodd"
              />
            </svg>
          </a>

          <div className="flex flex-1 items-center justify-center">
            <SubmitConfirmFlow
              assignment={assignment}
              studentId={studentId}
              status={status}
              submittedAt={submission?.submittedAt}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
