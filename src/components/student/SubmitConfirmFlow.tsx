import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Assignment, SubmissionStatus } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface SubmitConfirmFlowProps {
  assignment: Assignment;
  studentId: string;
  status: SubmissionStatus;
  submittedAt?: string;
}

export function SubmitConfirmFlow({
  assignment,
  studentId,
  status,
  submittedAt,
}: SubmitConfirmFlowProps) {
  const { dispatch, announce } = useApp();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const handleConfirm = () => {
    dispatch({
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: assignment.id, studentId },
    });
    announce('Assignment marked as submitted.');
    setDialogOpen(false);
    setJustSubmitted(true);
  };

  if (status === 'submitted') {
    const formattedDate = submittedAt ? formatDisplayDate(submittedAt) : 'today';
    return (
      <div
        className={`inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 ${
          justSubmitted ? 'animate-check-pop' : ''
        }`}
      >
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
            clipRule="evenodd"
          />
        </svg>
        <span>Submitted on {formattedDate}</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
      >
        Yes, I have submitted
      </button>

      <ConfirmDialog
        open={dialogOpen}
        title="Confirm submission?"
        description={`This will mark ${assignment.title} as submitted. Make sure you've uploaded your work to the Drive link.`}
        confirmLabel="Confirm submission"
        cancelLabel="Cancel"
        onConfirm={handleConfirm}
        onCancel={() => setDialogOpen(false)}
      />
    </>
  );
}
