import { afterEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { initialProblemState, problemReducer, ProblemProvider, useProblemState } from './problem-state';

function Probe() {
  const { state } = useProblemState();
  return <div>{`problem:${state.problemId}`}</div>;
}

describe('problemReducer', () => {
  it('selectProblem sets the problem and marks it chosen', () => {
    expect(problemReducer(initialProblemState, { type: 'selectProblem', id: 'turnos' })).toEqual({
      problemId: 'turnos',
      problemChosen: true,
      origin: null
    });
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
