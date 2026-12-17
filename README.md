# JoinEazy Assignment Dashboard

A role-aware assignment and submission tracking dashboard for **Students** and **Instructors (Admins)** built with React, TypeScript, Vite, and Tailwind CSS v4.

## Overview & Screenshots

- **Student Dashboard**: Bento progress summary with animated progress ring, overdue/pending/submitted counts, search/status/due/sort filters, overdue highlighting, external Drive links, and a two-step submission confirmation flow with live progress updates.
- **Instructor (Admin) Dashboard**: Scoped assignment management, summary tiles, expandable submission tracking (desktop table & responsive mobile stacked cards), and a validated create/edit modal with searchable student audience selection.
- **Resilience, Theme & Accessibility**: Simulated async loading (`?error=1` / **Simulate error** + **Retry**), `localStorage` schema/version fallback, light/dark mode, `prefers-reduced-motion` support, dialog focus traps, and `aria-live` status announcements.

### Student Dashboard (Light Mode)
![Student Dashboard Light Mode](./docs/screenshots/student-light.png)

### Student Dashboard (Dark Mode)
![Student Dashboard Dark Mode](./docs/screenshots/student-dark.png)

### Instructor Dashboard (Expanded Submissions)
![Instructor Dashboard](./docs/screenshots/admin-dashboard.png)

---

## Setup

```bash
cd joineazy-dashboard
npm install
npm run dev
```

### Available Scripts

- `npm run dev` — Start the Vite development server
- `npm test` — Run the Vitest + React Testing Library test suite (`18` tests across `7` files)
- `npm run build` — Type-check (`tsc -b`) and build the production bundle
- `npm run lint` — Run Oxlint static checks

> **Demo tip**: Visit `http://localhost:5173/?error=1` or click **Simulate error** in the header to demonstrate the loading skeleton, error banner, and **Retry** recovery flow. Click **Reset demo data** at any time to clear `localStorage` and reseed initial data.

---

## Demo Credentials

The app uses a persona switcher (no password required) seeded from [`src/data/seed.ts`](./src/data/seed.ts):

| Name | Email | Role | ID |
| --- | --- | --- | --- |
| Prof. Mehta | `mehta@joineazy.edu` | `admin` | `admin-1` |
| Prof. Iyer | `iyer@joineazy.edu` | `admin` | `admin-2` |
| Aarav Sharma | `aarav@joineazy.edu` | `student` | `student-1` |
| Diya Patel | `diya@joineazy.edu` | `student` | `student-2` |
| Rohan Verma | `rohan@joineazy.edu` | `student` | `student-3` |
| Ananya Nair | `ananya@joineazy.edu` | `student` | `student-4` |
| Kabir Singh | `kabir@joineazy.edu` | `student` | `student-5` |

---

## Folder Structure

```text
joineazy-dashboard/
├── docs/screenshots/              # Captured UI screenshots for documentation
├── src/
│   ├── components/
│   │   ├── admin/                 # Instructor dashboard, assignment CRUD modal, student picker, submission table
│   │   ├── auth/                  # Persona login picker (LoginView)
│   │   ├── layout/                # Responsive header navbar with collapsible mobile/tablet menu
│   │   ├── student/               # Bento progress summary, filterable assignment cards, two-step submit flow
│   │   └── ui/                    # Reusable primitives (Badge, Modal, ConfirmDialog, ProgressRing, EmptyState, Skeleton)
│   ├── context/                   # AppContext provider and pure appReducer state transitions
│   ├── data/                      # Relative-date seed data generator (daysFromNow, createSeedState)
│   ├── hooks/                     # Reusable hooks (useAssignmentFilters, useDialogFocusTrap)
│   ├── selectors/                 # Pure visibility, progress, completion, and overdue/due-label selectors
│   ├── services/                  # localStorage persistence (storage.ts) and swappable async API wrapper (api.ts)
│   ├── test/                      # Vitest + jest-dom setup
│   ├── types/                     # Domain TypeScript interfaces (User, Assignment, Submission, AppState)
│   ├── utils/                     # Display date formatting helpers
│   ├── App.tsx                    # Top-level role/status router wrapped in AppProvider
│   └── index.css                  # Tailwind CSS v4 config, dark variant, theme tokens, reduced-motion rules
├── index.html                     # Root HTML with Inter font links
├── vitest.config.ts               # Vitest jsdom environment configuration
└── vite.config.ts                 # Vite + React + Tailwind v4 plugin configuration
```

---

## Component Architecture & Data Flow

```text
App (AppProvider)
├── Navbar (theme toggle, simulate error, reset demo data, switch user)
└── main
    ├── DashboardSkeleton          (status === 'loading')
    ├── EmptyState + Retry         (status === 'error')
    ├── LoginView                  (!currentUser)
    ├── StudentDashboard           (role === 'student')
    │   ├── ProgressSummary        (ProgressRing + Pending/Overdue/Submitted tiles)
    │   ├── Filter Bar             (useAssignmentFilters: search, status, due, sort)
    │   └── AssignmentCard[]       (Badge, Drive link, SubmitConfirmFlow → ConfirmDialog)
    └── AdminDashboard             (role === 'admin')
        ├── Summary Tiles          (Total assignments, Avg completion)
        ├── AssignmentList         (CompletionBar, Edit/Delete, expandable SubmissionTable)
        ├── Modal → AssignmentForm (validation + StudentPicker)
        └── ConfirmDialog          (delete confirmation)
```

### Unidirectional Data Flow

`Component → dispatch(action) → appReducer(state, action) → updated AppState → pure selectors → Component`

1. **User action**: A component dispatches a typed action (e.g., `SUBMIT_ASSIGNMENT`, `CREATE_ASSIGNMENT`, `UPDATE_ASSIGNMENT`, `DELETE_ASSIGNMENT`).
2. **Reducer transition**: `appReducer` produces the next immutable `AppState` while enforcing business rules (such as verifying the acting student on submission or reconciling submission rows on audience changes).
3. **Persistence side effect**: `AppContext`'s `useEffect` listens to `state` changes (once `status === 'ready'`) and persists to `localStorage` via `saveState(state)` and syncs the `.dark` class on `document.documentElement`.
4. **Pure derivation**: Components compute visible assignments, completion percentages, overdue flags, and due labels through pure selectors in `src/selectors/assignmentSelectors.ts`—keeping derived data out of state.

---

## Key Design Decisions & Edge Cases

1. **Context + `useReducer` instead of Redux**: The domain has a single cohesive state tree (`users`, `assignments`, `submissions`, `currentUserId`, `theme`) with low-frequency updates. React's built-in `useReducer` + Context gives strict action contracts and predictable transitions with zero extra bundle weight or boilerplate; if the app grew to dozens of independent slices or optimistic query caching, migrating to Zustand or TanStack Query would be straightforward.
2. **Normalized `Submission` entity instead of embedding status inside `Assignment`**: Separating `Submission` (`assignmentId`, `studentId`, `status`, `submittedAt`) avoids nested array mutations on every student action, supports per-student timestamps cleanly, and mirrors a relational backend schema.
3. **Pure selector layer (`assignmentSelectors.ts`)**: All visibility (`'all' | string[]`), completion math, and relative date logic (`"Due today"`, `"Due in 2 days"`, `"Overdue by 1 day"`) live outside React components so they are trivial to unit-test and reuse across both Student and Admin dashboards.
4. **Isolated `storage.ts` and swappable `api.ts`**: Only `src/services/storage.ts` touches `localStorage` (with version + schema validation that clears corrupt data and falls back to seed). `src/services/api.ts` wraps initial loading in an async `delay(400)`, making it the single file to swap when connecting a real REST/GraphQL backend.
5. **Reconciling edge cases & accessibility**:
   - **Audience editing**: Updating an assignment's audience adds missing `pending` submission rows for newly added students, removes rows for unassigned students, and preserves existing `submitted` records and timestamps.
   - **Assignment deletion**: Deleting an assignment atomically removes both the assignment and all of its associated `Submission` records behind a `ConfirmDialog`.
   - **Student submission guard**: `SUBMIT_ASSIGNMENT` verifies `currentUserId === studentId`, `role === 'student'`, and assignment membership before updating status, then announces `"Assignment marked as submitted."` via an `aria-live="polite"` region.
   - **Responsive & accessible dialogs**: `SubmissionTable` switches from a semantic HTML `<table>` on desktop to stacked cards on mobile; `Modal` and `ConfirmDialog` share `useDialogFocusTrap` to trap `Tab`/`Shift+Tab` and restore focus on close.

---

## Possible Improvements

- **Real Backend & Persistence**: Replace `src/services/api.ts` with authenticated HTTP endpoints backed by PostgreSQL/Supabase or REST APIs with optimistic updates and server-side validation.
- **Authentication & Authorization**: Add real OAuth/JWT login (e.g., Google Sign-In) with server-enforced RBAC instead of the demo persona switcher.
- **Direct File Uploads & Previews**: Support uploading assignment deliverables directly (or picking files via Google Drive Picker API) instead of pasting an external Drive URL.
- **Notifications & Reminders**: Add due-soon email/in-app reminders and instructor grading/feedback comments on individual submissions.
