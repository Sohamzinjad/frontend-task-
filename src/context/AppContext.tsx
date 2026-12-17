import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { getInitialState, type GetInitialStateOptions } from '../services/api';
import { clearState, saveState } from '../services/storage';
import type { AppState, User } from '../types';
import { appReducer, type AppAction } from './reducer';

export type AppLoadStatus = 'loading' | 'ready' | 'error';

export interface AppContextValue {
  state: AppState;
  status: AppLoadStatus;
  error: string | null;
  currentUser: User | null;
  dispatch: Dispatch<AppAction>;
  resetDemo: () => void;
  retry: () => void;
  simulateError: () => void;
  announce: (message: string) => void;
}

const EMPTY_STATE: AppState = {
  users: [],
  assignments: [],
  submissions: [],
  currentUserId: null,
  theme: 'light',
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, EMPTY_STATE);
  const [status, setStatus] = useState<AppLoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const requestIdRef = useRef(0);

  const loadFromApi = useCallback((options: GetInitialStateOptions = {}) => {
    const requestId = ++requestIdRef.current;

    getInitialState(options)
      .then((initialState) => {
        if (requestId !== requestIdRef.current) return;
        dispatch({ type: 'INIT', payload: initialState });
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (requestId !== requestIdRef.current) return;
        setError(err instanceof Error ? err.message : 'Failed to load application state');
        setStatus('error');
      });
  }, []);

  useEffect(() => {
    loadFromApi();
    return () => {
      requestIdRef.current += 1;
    };
  }, [loadFromApi]);

  useEffect(() => {
    if (status !== 'ready') return;
    saveState(state);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state, status]);

  const currentUser = state.users.find((user) => user.id === state.currentUserId) ?? null;

  const resetDemo = useCallback(() => {
    clearState();
    dispatch({ type: 'RESET_DEMO' });
    setError(null);
    setStatus('ready');
  }, []);

  const retry = useCallback(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('error')) {
        url.searchParams.delete('error');
        window.history.replaceState({}, '', url.toString());
      }
    }
    setStatus('loading');
    setError(null);
    loadFromApi({ ignoreErrorParam: true });
  }, [loadFromApi]);

  const simulateError = useCallback(() => {
    setStatus('loading');
    setError(null);
    loadFromApi({ simulateError: true });
  }, [loadFromApi]);

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        status,
        error,
        currentUser,
        dispatch,
        resetDemo,
        retry,
        simulateError,
        announce,
      }}
    >
      {children}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
