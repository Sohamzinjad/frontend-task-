import { LoginView } from './components/auth/LoginView';
import { Navbar } from './components/layout/Navbar';
import { StudentDashboard } from './components/student/StudentDashboard';
import { EmptyState } from './components/ui/EmptyState';
import { DashboardSkeleton } from './components/ui/Skeleton';
import { AppProvider, useApp } from './context/AppContext';

function AppShell() {
  const { status, error, currentUser, dispatch } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {status === 'loading' ? (
          <DashboardSkeleton />
        ) : status === 'error' ? (
          <EmptyState
            title="Unable to load dashboard"
            description={error ?? 'Something went wrong while initializing the application.'}
            action={{
              label: 'Reset demo data',
              onClick: () => dispatch({ type: 'RESET_DEMO' }),
            }}
          />
        ) : !currentUser ? (
          <LoginView />
        ) : currentUser.role === 'student' ? (
          <StudentDashboard />
        ) : (
          <EmptyState
            title={`Signed in as ${currentUser.name}`}
            description="Admin dashboard view is coming in the next phase. Switch to a student account to view the student dashboard."
            action={{
              label: 'Switch user',
              onClick: () => dispatch({ type: 'LOGOUT' }),
            }}
          />
        )}
      </main>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
