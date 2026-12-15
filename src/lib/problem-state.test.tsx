import { afterEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SolutionEntry } from '@/components/solutions/solution-entry';
import { initialProblemState, problemReducer, ProblemProvider, useProblemState } from './problem-state';

function Probe() {
  const { state } = useProblemState();
  return (
    <>
      <div>{`problem:${state.problemId}`}</div>
      <div>{`chosen:${state.problemChosen}`}</div>
      <div>{`origin:${state.origin}`}</div>
    </>
  );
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
  it('init with an empty URL keeps what the page entry set', () => {
    const entered = { problemId: 'integraciones', problemChosen: true, origin: 'integraciones' } as const;
    expect(problemReducer(entered, { type: 'init', problemId: null, origin: null })).toEqual(entered);
  });
  it('pageEntry chooses the page problem and origin on a fresh visit', () => {
    expect(problemReducer(initialProblemState, { type: 'pageEntry', problemId: 'integraciones', origin: 'integraciones' })).toEqual({
      problemId: 'integraciones',
      problemChosen: true,
      origin: 'integraciones'
    });
  });
  it('pageEntry keeps a problem and origin the visitor already has', () => {
    const visitor = { problemId: 'stock', problemChosen: true, origin: 'mail-talleres' } as const;
    expect(problemReducer(visitor, { type: 'pageEntry', problemId: 'integraciones', origin: 'integraciones' })).toEqual(visitor);
  });
  it('pageEntry with no problem only sets the origin', () => {
    expect(problemReducer(initialProblemState, { type: 'pageEntry', problemId: null, origin: 'sistemas-de-gestion' })).toEqual({
      ...initialProblemState,
      origin: 'sistemas-de-gestion'
    });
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

  // On first load the page's entry effect (a child) runs before the
  // provider's URL read (the parent), so the URL has to win over it.
  it('the URL wins over the page entry', async () => {
    window.history.replaceState({}, '', '/soluciones/integraciones?problema=turnos&origen=mail');
    render(
      <ProblemProvider>
        <SolutionEntry problemId="integraciones" origin="integraciones" />
        <Probe />
      </ProblemProvider>
    );
    expect(await screen.findByText('problem:turnos')).toBeTruthy();
    expect(screen.getByText('chosen:true')).toBeTruthy();
    expect(screen.getByText('origin:mail')).toBeTruthy();
  });
  it('without URL params the page entry stands', async () => {
    window.history.replaceState({}, '', '/soluciones/integraciones');
    render(
      <ProblemProvider>
        <SolutionEntry problemId="integraciones" origin="integraciones" />
        <Probe />
      </ProblemProvider>
    );
    expect(await screen.findByText('problem:integraciones')).toBeTruthy();
    expect(screen.getByText('chosen:true')).toBeTruthy();
    expect(screen.getByText('origin:integraciones')).toBeTruthy();
  });
});
