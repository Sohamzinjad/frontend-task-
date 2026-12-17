import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';

export function LoginView() {
  const { state, dispatch } = useApp();
  const students = state.users.filter((user) => user.role === 'student');
  const admins = state.users.filter((user) => user.role === 'admin');

  const handleLogin = (userId: string) => {
    dispatch({ type: 'LOGIN', payload: { userId } });
  };

  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="text-center">
        <Badge variant="brand">JoinEazy Demo Workspace</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Choose an account to continue
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Select a student or instructor persona to explore the assignment dashboard.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Students
          </h2>
          <div className="mt-3 space-y-2">
            {students.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => handleLogin(student.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-brand-500 hover:bg-indigo-50/40 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:hover:border-brand-500 dark:hover:bg-brand-500/10"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {student.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{student.email}</p>
                </div>
                <Badge variant="brand">Student</Badge>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Instructors (Admin)
          </h2>
          <div className="mt-3 space-y-2">
            {admins.map((admin) => (
              <button
                key={admin.id}
                type="button"
                onClick={() => handleLogin(admin.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-brand-500 hover:bg-indigo-50/40 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:hover:border-brand-500 dark:hover:bg-brand-500/10"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {admin.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{admin.email}</p>
                </div>
                <Badge variant="neutral">Admin</Badge>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
