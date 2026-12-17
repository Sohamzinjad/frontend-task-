import { useId, useMemo, useState } from 'react';
import type { User } from '../../types';

interface StudentPickerProps {
  students: User[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  error?: string;
}

export function StudentPicker({
  students,
  selectedIds,
  onChange,
  error,
}: StudentPickerProps) {
  const searchId = useId();
  const [query, setQuery] = useState('');

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q),
    );
  }, [students, query]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((student) => selectedSet.has(student.id));

  const toggleStudent = (studentId: string) => {
    if (selectedSet.has(studentId)) {
      onChange(selectedIds.filter((id) => id !== studentId));
    } else {
      onChange([...selectedIds, studentId]);
    }
  };

  const handleSelectAllToggle = () => {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredStudents.map((s) => s.id));
      onChange(selectedIds.filter((id) => !visibleIds.has(id)));
    } else {
      const next = new Set(selectedIds);
      for (const student of filteredStudents) {
        next.add(student.id);
      }
      onChange(Array.from(next));
    }
  };

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={searchId} className="sr-only">
          Search students
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search students..."
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={handleSelectAllToggle}
          className="min-h-10 shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {allVisibleSelected ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
        {filteredStudents.length === 0 ? (
          <p className="py-3 text-center text-xs text-slate-500 dark:text-slate-400">
            No students match "{query}"
          </p>
        ) : (
          filteredStudents.map((student) => (
            <label
              key={student.id}
              className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-white dark:hover:bg-slate-900"
            >
              <input
                type="checkbox"
                checked={selectedSet.has(student.id)}
                onChange={() => toggleStudent(student.id)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {student.name}
              </span>
              <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                {student.email}
              </span>
            </label>
          ))
        )}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">
          {selectedIds.length} of {students.length} selected
        </span>
        {error ? (
          <span className="font-medium text-rose-600 dark:text-rose-400">{error}</span>
        ) : null}
      </div>
    </div>
  );
}
