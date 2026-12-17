import { AdminDashboard } from './components/admin/AdminDashboard';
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
          <AdminDashboard />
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
