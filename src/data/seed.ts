import type { AppState, Assignment, Submission, User } from '../types';

/**
 * Returns an ISO string for `days` relative to today at end of local day (23:59:59.999)
 * so "due today" and "overdue" states always demo deterministically.
 */
export function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
}

const SEED_USERS: User[] = [
  { id: 'admin-1', name: 'Prof. Mehta', email: 'mehta@joineazy.edu', role: 'admin' },
  { id: 'admin-2', name: 'Prof. Iyer', email: 'iyer@joineazy.edu', role: 'admin' },
  { id: 'student-1', name: 'Aarav Sharma', email: 'aarav@joineazy.edu', role: 'student' },
  { id: 'student-2', name: 'Diya Patel', email: 'diya@joineazy.edu', role: 'student' },
  { id: 'student-3', name: 'Rohan Verma', email: 'rohan@joineazy.edu', role: 'student' },
  { id: 'student-4', name: 'Ananya Nair', email: 'ananya@joineazy.edu', role: 'student' },
  { id: 'student-5', name: 'Kabir Singh', email: 'kabir@joineazy.edu', role: 'student' },
];

const PRE_SUBMITTED_PAIRS: ReadonlySet<string> = new Set([
  'assign-1:student-1',
  'assign-1:student-2',
  'assign-1:student-3',
  'assign-2:student-1',
  'assign-2:student-4',
  'assign-3:student-2',
  'assign-4:student-1',
  'assign-4:student-5',
  'assign-5:student-2',
  'assign-5:student-4',
]);

function buildSeedAssignments(): Assignment[] {
  return [
    {
      id: 'assign-1',
      title: 'React State & Hooks Lab',
      description:
        'Build a multi-step form with useReducer and custom validation hooks. Upload your repository link and walkthrough notes to Drive.',
      dueDate: daysFromNow(-2),
      driveLink: 'https://drive.google.com/drive/folders/react-state-hooks-lab',
      createdBy: 'admin-1',
      assignedTo: 'all',
      createdAt: daysFromNow(-9),
    },
    {
      id: 'assign-2',
      title: 'REST API Integration Exercise',
      description:
        'Implement an async data-fetching layer with loading, error, and retry states against the mock endpoints.',
      dueDate: daysFromNow(0),
      driveLink: 'https://drive.google.com/drive/folders/rest-api-integration',
      createdBy: 'admin-2',
      assignedTo: 'all',
      createdAt: daysFromNow(-7),
    },
    {
      id: 'assign-3',
      title: 'System Design Case Study',
      description:
        'Draft an architecture brief covering client-side caching, optimistic updates, and role-based access boundaries.',
      dueDate: daysFromNow(2),
      driveLink: 'https://drive.google.com/drive/folders/system-design-case-study',
      createdBy: 'admin-1',
      assignedTo: ['student-1', 'student-2', 'student-3'],
      createdAt: daysFromNow(-5),
    },
    {
      id: 'assign-4',
      title: 'TypeScript Generics Workshop',
      description:
        'Complete the type-safe selector and reducer exercises without using any or non-null assertions.',
      dueDate: daysFromNow(5),
      driveLink: 'https://drive.google.com/drive/folders/ts-generics-workshop',
      createdBy: 'admin-2',
      assignedTo: 'all',
      createdAt: daysFromNow(-3),
    },
    {
      id: 'assign-5',
      title: 'Accessibility Audit Report',
      description:
        'Audit keyboard navigation, focus traps, and color contrast across your dashboard components and document fixes.',
      dueDate: daysFromNow(-1),
      driveLink: 'https://drive.google.com/drive/folders/a11y-audit-report',
      createdBy: 'admin-1',
      assignedTo: ['student-2', 'student-4', 'student-5'],
      createdAt: daysFromNow(-6),
    },
    {
      id: 'assign-6',
      title: 'Testing with Vitest & RTL',
      description:
        'Write unit and integration tests covering selectors, state transitions, and submission flows.',
      dueDate: daysFromNow(7),
      driveLink: 'https://drive.google.com/drive/folders/vitest-rtl-testing',
      createdBy: 'admin-2',
      assignedTo: 'all',
      createdAt: daysFromNow(-1),
    },
  ];
}

function buildSeedSubmissions(users: User[], assignments: Assignment[]): Submission[] {
  const allStudentIds = users.filter((u) => u.role === 'student').map((u) => u.id);
  const submissions: Submission[] = [];
  const submittedTimestamp = daysFromNow(-1);

  for (const assignment of assignments) {
    const targetIds = assignment.assignedTo === 'all' ? allStudentIds : assignment.assignedTo;
    for (const studentId of targetIds) {
      const isSubmitted = PRE_SUBMITTED_PAIRS.has(`${assignment.id}:${studentId}`);
      submissions.push({
        id: `sub-${assignment.id}-${studentId}`,
        assignmentId: assignment.id,
        studentId,
        status: isSubmitted ? 'submitted' : 'pending',
        ...(isSubmitted ? { submittedAt: submittedTimestamp } : {}),
      });
    }
  }

  return submissions;
}

export function createSeedState(): AppState {
  const users = SEED_USERS.map((user) => ({ ...user }));
  const assignments = buildSeedAssignments();
  const submissions = buildSeedSubmissions(users, assignments);

  return {
    users,
    assignments,
    submissions,
    currentUserId: null,
    theme: 'light',
  };
}
