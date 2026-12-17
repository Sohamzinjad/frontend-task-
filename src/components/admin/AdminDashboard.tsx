import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getAdminAssignments, getCompletion } from '../../selectors/assignmentSelectors';
import type { Assignment } from '../../types';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { DashboardSkeleton } from '../ui/Skeleton';
import { AssignmentForm, type AssignmentFormValues } from './AssignmentForm';
import { AssignmentList } from './AssignmentList';

export function AdminDashboard() {
  const { state, status, currentUser, dispatch } = useApp();
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | undefined>(
    undefined,
  );
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);

  if (status === 'loading') {
    return <DashboardSkeleton />;
  }

  if (!currentUser || currentUser.role !== 'admin') {
    return null;
  }

  const assignments = getAdminAssignments(state, currentUser.id);
  const students = state.users.filter((user) => user.role === 'student');

  const avgCompletion =
    assignments.length === 0
      ? 0
      : Math.round(
          assignments.reduce(
            (sum, assignment) => sum + getCompletion(state, assignment).percent,
            0,
          ) / assignments.length,
        );

  const openCreateModal = () => {
    setEditingAssignment(undefined);
    setFormModalOpen(true);
  };

  const openEditModal = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setFormModalOpen(true);
  };

  const closeFormModal = () => {
    setFormModalOpen(false);
    setEditingAssignment(undefined);
  };

  const handleFormSubmit = (values: AssignmentFormValues) => {
    if (editingAssignment) {
      dispatch({
        type: 'UPDATE_ASSIGNMENT',
        payload: {
          id: editingAssignment.id,
          updates: values,
        },
      });
    } else {
      dispatch({
        type: 'CREATE_ASSIGNMENT',
        payload: {
          ...values,
          createdBy: currentUser.id,
        },
      });
    }
    closeFormModal();
  };

  const handleConfirmDelete = () => {
    if (!deletingAssignment) return;
    dispatch({
      type: 'DELETE_ASSIGNMENT',
      payload: { assignmentId: deletingAssignment.id },
    });
    setDeletingAssignment(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Instructor Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage assignments and track student submissions for {currentUser.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
        >
          New assignment
        </button>
      </div>

      <section
        aria-label="Instructor summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Total assignments
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
            {assignments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Avg completion
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-600 dark:text-indigo-400">
            {avgCompletion}%
          </p>
        </div>
      </section>

      {assignments.length === 0 ? (
        <EmptyState
          title="No assignments created yet"
          description="Create your first assignment to distribute coursework and track student submissions."
          action={{
            label: 'New assignment',
            onClick: openCreateModal,
          }}
        />
      ) : (
        <AssignmentList
          assignments={assignments}
          state={state}
          onEdit={openEditModal}
          onDelete={(assignment) => setDeletingAssignment(assignment)}
        />
      )}

      <Modal
        open={formModalOpen}
        title={editingAssignment ? 'Edit assignment' : 'New assignment'}
        onClose={closeFormModal}
      >
        <AssignmentForm
          key={editingAssignment?.id ?? 'new'}
          students={students}
          initialAssignment={editingAssignment}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingAssignment)}
        title="Delete assignment?"
        description={
          deletingAssignment
            ? `Delete "${deletingAssignment.title}"? This also removes all student submissions.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingAssignment(null)}
      />
    </div>
  );
}
