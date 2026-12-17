import {
  getStatus,
  getStudentAssignments,
  getStudentProgress,
  isOverdue,
} from '../../selectors/assignmentSelectors';
import type { AppState } from '../../types';
import { ProgressRing } from '../ui/ProgressRing';

interface ProgressSummaryProps {
  state: AppState;
  studentId: string;
}

export function ProgressSummary({ state, studentId }: ProgressSummaryProps) {
  const assignments = getStudentAssignments(state, studentId);
  const progress = getStudentProgress(state, studentId);

  const submittedCount = progress.submitted;
  const pendingCount = assignments.filter(
    (assignment) => getStatus(state, assignment.id, studentId) === 'pending',
  ).length;
  const overdueCount = assignments.filter((assignment) =>
    isOverdue(assignment, getStatus(state, assignment.id, studentId)),
  ).length;

  const isAllDone = progress.total > 0 && submittedCount === progress.total;
  const motivationText =
    progress.total === 0
      ? 'No assignments assigned yet'
      : isAllDone
        ? 'All done!'
        : `Keep going — ${pendingCount} left to submit`;

  return (
    <section
      aria-label="Progress summary"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
        <ProgressRing
          percent={progress.percent}
          label={`${progress.submitted} of ${progress.total} submitted (${progress.percent}%)`}
        />
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Course Progress
          </p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
            {progress.submitted} of {progress.total} submitted
          </h2>
          <p
            className={
              isAllDone
                ? 'mt-1 text-sm font-medium text-emerald-600 dark:text-emerald-400'
                : 'mt-1 text-sm text-slate-600 dark:text-slate-400'
            }
          >
            {motivationText}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Overdue
          </span>
          <span
            className={
              overdueCount > 0
                ? 'text-2xl font-bold text-rose-600 dark:text-rose-400'
                : 'text-2xl font-bold text-slate-900 dark:text-slate-100'
            }
          >
            {overdueCount}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5">
          <div className="rounded-xl bg-amber-50/80 px-1.5 py-2 text-center dark:bg-amber-500/10">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              {pendingCount}
            </p>
            <p className="truncate text-[10px] font-medium text-amber-700/80 lg:text-[11px] dark:text-amber-400/80">
              Pending
            </p>
          </div>
          <div className="rounded-xl bg-rose-50/80 px-1.5 py-2 text-center dark:bg-rose-500/10">
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
              {overdueCount}
            </p>
            <p className="truncate text-[10px] font-medium text-rose-600/80 lg:text-[11px] dark:text-rose-400/80">
              Overdue
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50/80 px-1.5 py-2 text-center dark:bg-emerald-500/10">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {submittedCount}
            </p>
            <p className="truncate text-[10px] font-medium text-emerald-600/80 lg:text-[11px] dark:text-emerald-400/80">
              Submitted
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
