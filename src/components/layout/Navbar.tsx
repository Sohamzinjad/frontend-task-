import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';

export function Navbar() {
  const { state, currentUser, dispatch } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            J
          </div>
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            JoinEazy
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {currentUser.name}
              </span>
              <Badge variant={currentUser.role === 'admin' ? 'brand' : 'neutral'}>
                {currentUser.role}
              </Badge>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            aria-label={
              state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {state.theme === 'dark' ? 'Light' : 'Dark'}
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET_DEMO' })}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Reset demo
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'LOGOUT' })}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              Switch user
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
