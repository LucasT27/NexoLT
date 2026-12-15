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
  | { type: 'pageEntry'; problemId: ProblemId | null; origin: string }
  | { type: 'selectProblem'; id: ProblemId };

export const initialProblemState: ProblemState = {
  problemId: 'stock',
  problemChosen: false,
  origin: null
};

export function problemReducer(state: ProblemState, action: ProblemAction): ProblemState {
  switch (action.type) {
    // The URL (?problema=, ?origen=, utm_*) read once on first load. What it
    // has wins; what it lacks leaves the state as is, so a page entry that
    // ran first (a child effect runs before the provider's) survives.
    case 'init': {
      const base = action.problemId ? { ...state, problemId: action.problemId, problemChosen: true } : state;
      return { ...base, origin: action.origin ?? state.origin };
    }
    // A solution page's own problem and origin: they only fill what the
    // visitor does not have yet.
    case 'pageEntry': {
      let next = state;
      if (action.problemId && !state.problemChosen) next = { ...next, problemId: action.problemId, problemChosen: true };
      if (state.origin === null) next = { ...next, origin: action.origin };
      return next;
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
  enterPage(problemId: ProblemId | null, origin: string): void;
};

const ProblemContext = createContext<ProblemContextValue | null>(null);

export function ProblemProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(problemReducer, initialProblemState);

  useEffect(() => {
    const { problemId, origin } = readEntryParams(window.location.search);
    dispatch({ type: 'init', problemId, origin });
  }, []);

  const selectProblem = useCallback((id: ProblemId) => dispatch({ type: 'selectProblem', id }), []);
  const enterPage = useCallback(
    (problemId: ProblemId | null, origin: string) => dispatch({ type: 'pageEntry', problemId, origin }),
    []
  );
  const value = useMemo(() => ({ state, selectProblem, enterPage }), [state, selectProblem, enterPage]);

  return <ProblemContext.Provider value={value}>{children}</ProblemContext.Provider>;
}

export function useProblemState(): ProblemContextValue {
  const ctx = useContext(ProblemContext);
  if (!ctx) throw new Error('useProblemState must be used inside <ProblemProvider>');
  return ctx;
}
