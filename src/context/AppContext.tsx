import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { getInitialState } from '../services/api';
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

  useEffect(() => {
    let active = true;

    getInitialState()
      .then((initialState) => {
        if (!active) return;
        dispatch({ type: 'INIT', payload: initialState });
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load application state');
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (status !== 'ready') return;
    saveState(state);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state, status]);

  const currentUser = state.users.find((user) => user.id === state.currentUserId) ?? null;

  const resetDemo = () => {
    clearState();
    dispatch({ type: 'RESET_DEMO' });
    setError(null);
    setStatus('ready');
  };

  return (
    <AppContext.Provider
      value={{ state, status, error, currentUser, dispatch, resetDemo }}
    >
      {children}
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
