import { getAssignedStudentIds, isOverdue } from '../../selectors/assignmentSelectors';
import type { AppState, Assignment, User } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { Badge } from '../ui/Badge';

interface SubmissionTableProps {
  assignment: Assignment;
  state: AppState;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function SubmissionTable({ assignment, state }: SubmissionTableProps) {
  const assignedIds = getAssignedStudentIds(assignment, state.users);
  const userById = new Map<string, User>(state.users.map((user) => [user.id, user]));

  const rows = assignedIds
    .map((studentId) => {
      const student = userById.get(studentId);
      if (!student) return null;

      const submission = state.submissions.find(
        (sub) => sub.assignmentId === assignment.id && sub.studentId === studentId,
      );
      const status = submission?.status ?? 'pending';
      const overdue = isOverdue(assignment, status);

      return {
        student,
        status,
        overdue,
        submittedDate: submission?.submittedAt
          ? formatDisplayDate(submission.submittedAt)
          : '—',
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (rows.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">
        No students assigned to this assignment.
      </p>
    );
  }

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-medium tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
              <th className="py-2.5 pr-4">Student</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="py-2.5 pl-4 text-right">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.map(({ student, status, overdue, submittedDate }) => {
              const badgeVariant =
                status === 'submitted' ? 'submitted' : overdue ? 'overdue' : 'pending';
              const badgeLabel =
                status === 'submitted' ? 'Submitted' : overdue ? 'Overdue' : 'Pending';

              return (
                <tr key={student.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-indigo-300"
                      >
                        {getInitials(student.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {student.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={badgeVariant}>{badgeLabel}</Badge>
                  </td>
                  <td className="py-3 pl-4 text-right text-xs text-slate-600 dark:text-slate-400">
                    {submittedDate}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="space-y-2 md:hidden">
        {rows.map(({ student, status, overdue, submittedDate }) => {
          const badgeVariant =
            status === 'submitted' ? 'submitted' : overdue ? 'overdue' : 'pending';
          const badgeLabel =
            status === 'submitted' ? 'Submitted' : overdue ? 'Overdue' : 'Pending';

          return (
            <div
              key={student.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-indigo-300"
                >
                  {getInitials(student.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {student.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Submitted: {submittedDate}
                  </p>
                </div>
              </div>
              <Badge variant={badgeVariant} className="shrink-0">
                {badgeLabel}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}
