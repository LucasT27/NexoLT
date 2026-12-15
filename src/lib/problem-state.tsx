'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { getProblem, type ProblemId } from '@/content/problems';
import type { ModuleId } from '@/content/modules';
import { readEntryParams } from './url-params';

export type ProblemState = {
  problemId: ProblemId;
  problemChosen: boolean;
  modules: ModuleId[];
  modulesTouched: boolean;
  origin: string | null;
};

export type ProblemAction =
  | { type: 'init'; problemId: ProblemId | null; origin: string | null }
  | { type: 'selectProblem'; id: ProblemId }
  | { type: 'toggleModule'; id: ModuleId };

export const initialProblemState: ProblemState = {
  problemId: 'stock',
  problemChosen: false,
  modules: [...getProblem('stock').modules],
  modulesTouched: false,
  origin: null
};

function choose(state: ProblemState, id: ProblemId): ProblemState {
  return { ...state, problemId: id, problemChosen: true, modules: [...getProblem(id).modules], modulesTouched: false };
}

export function problemReducer(state: ProblemState, action: ProblemAction): ProblemState {
  switch (action.type) {
    case 'init': {
      const base = action.problemId ? choose(state, action.problemId) : state;
      return { ...base, origin: action.origin };
    }
    case 'selectProblem':
      // Picking the problem already chosen again would reset the modules
      // switched on further down, so it changes nothing.
      if (action.id === state.problemId && state.problemChosen) return state;
      return choose(state, action.id);
    case 'toggleModule': {
      const modules = state.modules.includes(action.id)
        ? state.modules.filter((m) => m !== action.id)
        : [...state.modules, action.id];
      return { ...state, modules, modulesTouched: true };
    }
    default:
      return state;
  }
}

type ProblemContextValue = {
  state: ProblemState;
  selectProblem(id: ProblemId): void;
  toggleModule(id: ModuleId): void;
};

const ProblemContext = createContext<ProblemContextValue | null>(null);

export function ProblemProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(problemReducer, initialProblemState);

  useEffect(() => {
    const { problemId, origin } = readEntryParams(window.location.search);
    dispatch({ type: 'init', problemId, origin });
  }, []);

  const selectProblem = useCallback((id: ProblemId) => dispatch({ type: 'selectProblem', id }), []);
  const toggleModule = useCallback((id: ModuleId) => dispatch({ type: 'toggleModule', id }), []);
  const value = useMemo(() => ({ state, selectProblem, toggleModule }), [state, selectProblem, toggleModule]);

  return <ProblemContext.Provider value={value}>{children}</ProblemContext.Provider>;
}

export function useProblemState(): ProblemContextValue {
  const ctx = useContext(ProblemContext);
  if (!ctx) throw new Error('useProblemState must be used inside <ProblemProvider>');
  return ctx;
}
