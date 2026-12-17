import { useId, useMemo, useState, type FormEvent } from 'react';
import type { Assignment, User } from '../../types';
import { StudentPicker } from './StudentPicker';

export interface AssignmentFormValues {
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  assignedTo: 'all' | string[];
}

interface AssignmentFormProps {
  students: User[];
  initialAssignment?: Assignment;
  onSubmit: (values: AssignmentFormValues) => void;
  onCancel: () => void;
}

type TouchedFields = {
  title?: boolean;
  dueDate?: boolean;
  driveLink?: boolean;
  students?: boolean;
};

function toLocalDateInputValue(iso?: string): string {
  if (!iso) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toEndOfDayIso(dateValue: string): string {
  const [year, month, day] = dateValue.split('-').map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999).toISOString();
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function AssignmentForm({
  students,
  initialAssignment,
  onSubmit,
  onCancel,
}: AssignmentFormProps) {
  const titleId = useId();
  const descId = useId();
  const dueId = useId();
  const driveId = useId();

  const [title, setTitle] = useState(initialAssignment?.title ?? '');
  const [description, setDescription] = useState(initialAssignment?.description ?? '');
  const [dueDate, setDueDate] = useState(() =>
    toLocalDateInputValue(initialAssignment?.dueDate),
  );
  const [driveLink, setDriveLink] = useState(initialAssignment?.driveLink ?? '');
  const [audienceMode, setAudienceMode] = useState<'all' | 'selected'>(
    initialAssignment && Array.isArray(initialAssignment.assignedTo)
      ? 'selected'
      : 'all',
  );
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(
    initialAssignment && Array.isArray(initialAssignment.assignedTo)
      ? initialAssignment.assignedTo
      : [],
  );
  const [touched, setTouched] = useState<TouchedFields>({});

  const errors = useMemo(() => {
    const nextErrors: {
      title?: string;
      dueDate?: string;
      driveLink?: string;
      students?: string;
    } = {};

    if (!title.trim()) {
      nextErrors.title = 'Title is required.';
    }

    if (!dueDate.trim()) {
      nextErrors.dueDate = 'Due date is required.';
    }

    const trimmedUrl = driveLink.trim();
    if (!trimmedUrl) {
      nextErrors.driveLink = 'Drive link is required.';
    } else if (!isValidHttpUrl(trimmedUrl)) {
      nextErrors.driveLink = 'Enter a valid http:// or https:// URL.';
    }

    if (audienceMode === 'selected' && selectedStudentIds.length === 0) {
      nextErrors.students = 'Select at least one student.';
    }

    return nextErrors;
  }, [title, dueDate, driveLink, audienceMode, selectedStudentIds]);

  const isValid = Object.keys(errors).length === 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched({ title: true, dueDate: true, driveLink: true, students: true });
    if (!isValid) return;

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate: toEndOfDayIso(dueDate),
      driveLink: driveLink.trim(),
      assignedTo: audienceMode === 'all' ? 'all' : selectedStudentIds,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label
          htmlFor={titleId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Title <span className="text-rose-500">*</span>
        </label>
        <input
          id={titleId}
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
          placeholder="e.g. React Hooks Lab"
          aria-invalid={Boolean(touched.title && errors.title)}
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {touched.title && errors.title ? (
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor={descId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Description
        </label>
        <textarea
          id={descId}
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Instructions or deliverables..."
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={dueId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Due date <span className="text-rose-500">*</span>
          </label>
          <input
            id={dueId}
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, dueDate: true }))}
            aria-invalid={Boolean(touched.dueDate && errors.dueDate)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {touched.dueDate && errors.dueDate ? (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.dueDate}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={driveId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Drive link <span className="text-rose-500">*</span>
          </label>
          <input
            id={driveId}
            type="url"
            value={driveLink}
            onChange={(event) => setDriveLink(event.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, driveLink: true }))}
            placeholder="https://drive.google.com/..."
            aria-invalid={Boolean(touched.driveLink && errors.driveLink)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {touched.driveLink && errors.driveLink ? (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.driveLink}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Audience
        </legend>

        <div className="flex flex-wrap gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="radio"
              name="audience"
              value="all"
              checked={audienceMode === 'all'}
              onChange={() => setAudienceMode('all')}
              className="h-4 w-4 border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>All students</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="radio"
              name="audience"
              value="selected"
              checked={audienceMode === 'selected'}
              onChange={() => {
                setAudienceMode('selected');
                setTouched((prev) => ({ ...prev, students: true }));
              }}
              className="h-4 w-4 border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>Selected students</span>
          </label>
        </div>

        {audienceMode === 'selected' ? (
          <StudentPicker
            students={students}
            selectedIds={selectedStudentIds}
            onChange={(ids) => {
              setSelectedStudentIds(ids);
              setTouched((prev) => ({ ...prev, students: true }));
            }}
            error={touched.students ? errors.students : undefined}
          />
        ) : null}
      </fieldset>

      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-10 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!isValid}
          className="min-h-10 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-offset-slate-900"
        >
          {initialAssignment ? 'Save changes' : 'Create assignment'}
        </button>
      </div>
    </form>
  );
}
