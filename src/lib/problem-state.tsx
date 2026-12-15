'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { ProblemId } from '@/content/problems';
import { readEntryParams } from './url-params';

export type ProblemState = {
  problemId: ProblemId;
  problemChosen: boolean;
  origin: string | null;
};

export type ProblemAction =
  | { type: 'init'; problemId: ProblemId | null; origin: string | null }
  | { type: 'selectProblem'; id: ProblemId };

export const initialProblemState: ProblemState = {
  problemId: 'stock',
  problemChosen: false,
  origin: null
};

export function problemReducer(state: ProblemState, action: ProblemAction): ProblemState {
  switch (action.type) {
    case 'init': {
      const base = action.problemId ? { ...state, problemId: action.problemId, problemChosen: true } : state;
      return { ...base, origin: action.origin };
    }
    case 'selectProblem':
      return { ...state, problemId: action.id, problemChosen: true };
    default:
      return state;
  }
}

type ProblemContextValue = {
  state: ProblemState;
  selectProblem(id: ProblemId): void;
};

const ProblemContext = createContext<ProblemContextValue | null>(null);

export function ProblemProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(problemReducer, initialProblemState);

  useEffect(() => {
    const { problemId, origin } = readEntryParams(window.location.search);
    dispatch({ type: 'init', problemId, origin });
  }, []);

  const selectProblem = useCallback((id: ProblemId) => dispatch({ type: 'selectProblem', id }), []);
  const value = useMemo(() => ({ state, selectProblem }), [state, selectProblem]);

  return <ProblemContext.Provider value={value}>{children}</ProblemContext.Provider>;
}

export function useProblemState(): ProblemContextValue {
  const ctx = useContext(ProblemContext);
  if (!ctx) throw new Error('useProblemState must be used inside <ProblemProvider>');
  return ctx;
}
