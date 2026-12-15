import { afterEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { getProblem } from '@/content/problems';
import { initialProblemState, problemReducer, ProblemProvider, useProblemState } from './problem-state';

function Probe() {
  const { state } = useProblemState();
  return <div>{`problem:${state.problemId}`}</div>;
}

describe('problemReducer', () => {
  it('selectProblem marks the problem as chosen and resets modules to its suggestions', () => {
    const touched = problemReducer(initialProblemState, { type: 'toggleModule', id: 'stock' });
    const next = problemReducer(touched, { type: 'selectProblem', id: 'turnos' });
    expect(next).toMatchObject({ problemId: 'turnos', problemChosen: true, modulesTouched: false });
    expect(next.modules).toEqual(getProblem('turnos').modules);
  });
  it('toggleModule can empty the list and marks it touched', () => {
    let s = initialProblemState;
    for (const id of s.modules) s = problemReducer(s, { type: 'toggleModule', id });
    expect(s.modules).toEqual([]);
    expect(s.modulesTouched).toBe(true);
  });
  it('toggleModule adds a module that is off', () => {
    const s = problemReducer(initialProblemState, { type: 'toggleModule', id: 'reportes' });
    expect(s.modules).toContain('reportes');
  });
  it('re-selecting the problem already chosen is a no-op and keeps the modules as they are', () => {
    const chosen = problemReducer(initialProblemState, { type: 'selectProblem', id: 'turnos' });
    const touched = problemReducer(chosen, { type: 'toggleModule', id: 'reportes' });
    expect(problemReducer(touched, { type: 'selectProblem', id: 'turnos' })).toBe(touched);
  });
  it('re-selecting the default problem before any choice marks it chosen and keeps the edited modules', () => {
    let s = problemReducer(initialProblemState, { type: 'toggleModule', id: 'caja' });
    s = problemReducer(s, { type: 'toggleModule', id: 'reportes' });
    const edited = s.modules;
    expect(s).toMatchObject({ problemId: 'stock', problemChosen: false, modulesTouched: true });

    const next = problemReducer(s, { type: 'selectProblem', id: 'stock' });
    expect(next).toMatchObject({ problemId: 'stock', problemChosen: true, modulesTouched: true });
    expect(next.modules).toEqual(edited);
  });
  it('re-selecting the chosen problem after switching all its modules off restores the suggestions', () => {
    let s = problemReducer(initialProblemState, { type: 'selectProblem', id: 'turnos' });
    for (const id of s.modules) s = problemReducer(s, { type: 'toggleModule', id });
    expect(s.modules).toEqual([]);

    const next = problemReducer(s, { type: 'selectProblem', id: 'turnos' });
    expect(next).toMatchObject({ problemId: 'turnos', problemChosen: true, modulesTouched: false });
    expect(next.modules).toEqual(getProblem('turnos').modules);
  });
  it('picking a problem after switching everything off restores its modules', () => {
    let s = initialProblemState;
    for (const id of s.modules) s = problemReducer(s, { type: 'toggleModule', id });
    s = problemReducer(s, { type: 'selectProblem', id: 'stock' });
    expect(s.modules).toEqual(getProblem('stock').modules);
  });
  it('switching everything off and then picking another problem restores that problem’s modules', () => {
    let s = initialProblemState;
    for (const id of s.modules) s = problemReducer(s, { type: 'toggleModule', id });
    s = problemReducer(s, { type: 'selectProblem', id: 'consorcios' });
    expect(s.modules).toEqual(getProblem('consorcios').modules);
  });
  it('init with a problem behaves like selectProblem and keeps origin; init without one only sets origin', () => {
    expect(problemReducer(initialProblemState, { type: 'init', problemId: 'consorcios', origin: 'mail' })).toMatchObject({ problemId: 'consorcios', problemChosen: true, origin: 'mail' });
    expect(problemReducer(initialProblemState, { type: 'init', problemId: null, origin: null })).toEqual(initialProblemState);
    expect(problemReducer(initialProblemState, { type: 'init', problemId: null, origin: 'x' })).toEqual({ ...initialProblemState, origin: 'x' });
  });
});

describe('ProblemProvider', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('picks up ?problema from the URL after mount', async () => {
    window.history.replaceState(null, '', '/?problema=online');
    render(<ProblemProvider><Probe /></ProblemProvider>);
    expect(await screen.findByText('problem:online')).toBeTruthy();
  });
  it('keeps the default for a malformed ?problema', async () => {
    window.history.replaceState(null, '', '/?problema=nope');
    render(<ProblemProvider><Probe /></ProblemProvider>);
    expect(await screen.findByText('problem:stock')).toBeTruthy();
  });
  it('useProblemState throws outside the provider', () => {
    expect(() => render(<Probe />)).toThrow(/ProblemProvider/);
  });
});
