# JoinEazy Assignment Dashboard

A React + TypeScript + Tailwind CSS v4 assignment tracking dashboard supporting Student and Instructor (Admin) workflows.

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server
- `npm test` — Run Vitest + React Testing Library test suite
- `npm run build` — Type-check (`tsc -b`) and build production bundle
- `npm run lint` — Run Oxlint checks

## Architecture

- **`src/types/index.ts`**: Core domain types (`User`, `Assignment`, `Submission`, `AppState`).
- **`src/data/seed.ts`**: Deterministic relative seed generator (`daysFromNow`) with 2 admins, 5 students, 6 assignments, and pre-submitted entries.
- **`src/services/storage.ts`**: Sole `localStorage` boundary (`joineazy:v1`) with version and shape validation; invalid/corrupt entries clear and fall back to seed data.
- **`src/services/api.ts`**: Simulated async API (`delay(400)`) exposing `getInitialState()`. Swap this file for a real API client without changing context or UI components.
- **`src/selectors/assignmentSelectors.ts`**: Pure visibility, status, completion, overdue, and relative due-label selectors.
- **`src/context/reducer.ts` & `src/context/AppContext.tsx`**: State transitions, persistence, theme syncing, and `useApp()` hook.

## Edge Cases Handled

- **Audience editing reconciles submissions**: When an admin edits an assignment's audience (switching between `All students` and `Selected students` or adding/removing individual students), missing `pending` submission rows are added for newly assigned students, removed for students no longer assigned, and existing `submitted` rows are preserved intact.
- **Deleting an assignment cleans up submissions**: Deleting an assignment removes both the assignment record and all associated `Submission` rows in a single atomic reducer update (guarded behind a confirmation dialog).
- **Two-step student submission guard**: Submitting requires confirmation via `ConfirmDialog`, and the reducer verifies `currentUserId === studentId`, `role === 'student'`, and that the student is assigned to the target assignment.
- **Corrupt or outdated `localStorage` recovery**: Version or schema validation failures discard invalid stored state and recover cleanly to seed data.
