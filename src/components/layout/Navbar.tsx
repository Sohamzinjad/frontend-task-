import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';

export function Navbar() {
  const { state, currentUser, dispatch, resetDemo, simulateError } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            J
          </div>
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            JoinEazy
          </span>
        </div>

        {/* Desktop controls */}
        <div className="hidden items-center gap-2 lg:flex">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-200">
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
            className="min-h-10 whitespace-nowrap rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {state.theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>

          <button
            type="button"
            onClick={simulateError}
            className="min-h-10 whitespace-nowrap rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Simulate error
          </button>

          <button
            type="button"
            onClick={resetDemo}
            className="min-h-10 whitespace-nowrap rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Reset demo data
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'LOGOUT' })}
              className="min-h-10 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              Switch user
            </button>
          ) : null}
        </div>

        {/* Mobile / tablet menu button (40px+ tap target) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile / tablet collapsible menu */}
      {menuOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-2">
            {currentUser ? (
              <div className="flex items-center justify-between py-1">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {currentUser.name}
                </span>
                <Badge variant={currentUser.role === 'admin' ? 'brand' : 'neutral'}>
                  {currentUser.role}
                </Badge>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'TOGGLE_THEME' });
                setMenuOpen(false);
              }}
              className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            </button>

            <button
              type="button"
              onClick={() => {
                simulateError();
                setMenuOpen(false);
              }}
              className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Simulate error
            </button>

            <button
              type="button"
              onClick={() => {
                resetDemo();
                setMenuOpen(false);
              }}
              className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset demo data
            </button>

            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'LOGOUT' });
                  setMenuOpen(false);
                }}
                className="min-h-10 w-full rounded-lg bg-slate-900 px-3 text-left text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Switch user
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
