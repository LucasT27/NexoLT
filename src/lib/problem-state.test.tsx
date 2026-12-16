import { afterEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SolutionEntry } from '@/components/solutions/solution-entry';
import type { ProblemId } from '@/content/problems';
import { initialProblemState, problemReducer, ProblemProvider, useProblemState, type ProblemState } from './problem-state';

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

// The reducer, one action at a time, so each fixture says where its values came from.
const init = (state: ProblemState, problemId: ProblemId | null, origin: string | null) =>
  problemReducer(state, { type: 'init', problemId, origin });
const enter = (state: ProblemState, problemId: ProblemId | null, origin: string) =>
  problemReducer(state, { type: 'pageEntry', problemId, origin });
const select = (state: ProblemState, id: ProblemId) => problemReducer(state, { type: 'selectProblem', id });

describe('problemReducer', () => {
  it('selectProblem sets the problem and marks it chosen', () => {
    expect(select(initialProblemState, 'turnos')).toEqual({
      problemId: 'turnos',
      problemChosen: true,
      problemFromPage: false,
      origin: null,
      originFromPage: false
    });
  });
  it('init with a problem behaves like selectProblem and keeps origin; init without one only sets origin', () => {
    expect(init(initialProblemState, 'consorcios', 'mail')).toMatchObject({ problemId: 'consorcios', problemChosen: true, origin: 'mail' });
    expect(init(initialProblemState, null, null)).toEqual(initialProblemState);
    expect(init(initialProblemState, null, 'x')).toEqual({ ...initialProblemState, origin: 'x' });
  });
  it('init with an empty URL keeps what the page entry set', () => {
    const entered = enter(initialProblemState, 'integraciones', 'integraciones');
    expect(init(entered, null, null)).toEqual(entered);
  });
  it('pageEntry chooses the page problem and origin on a fresh visit', () => {
    expect(enter(initialProblemState, 'integraciones', 'integraciones')).toEqual({
      problemId: 'integraciones',
      problemChosen: true,
      problemFromPage: true,
      origin: 'integraciones',
      originFromPage: true
    });
  });
  it('pageEntry keeps a problem the visitor picked and an origin from the URL', () => {
    const visitor = select(init(initialProblemState, null, 'mail-talleres'), 'stock');
    expect(visitor).toMatchObject({ problemFromPage: false, originFromPage: false });
    expect(enter(visitor, 'integraciones', 'integraciones')).toEqual(visitor);
  });
  it('pageEntry with no problem only sets the origin', () => {
    expect(enter(initialProblemState, null, 'sistemas-de-gestion')).toEqual({
      ...initialProblemState,
      origin: 'sistemas-de-gestion',
      originFromPage: true
    });
  });
  it('the next solution page replaces the problem and origin the previous one set', () => {
    const pageB = enter(enter(initialProblemState, 'integraciones', 'integraciones'), 'online', 'webs-y-tiendas');
    expect(pageB).toMatchObject({ problemId: 'online', problemChosen: true, origin: 'webs-y-tiendas' });
  });
  it('a page with no problem of its own clears the previous page\'s', () => {
    const gestion = enter(enter(initialProblemState, 'integraciones', 'integraciones'), null, 'sistemas-de-gestion');
    expect(gestion).toMatchObject({ problemChosen: false, origin: 'sistemas-de-gestion' });
  });
  it('a problem the visitor picked after a page outlives the next page; the page origin moves on', () => {
    const picked = select(enter(initialProblemState, 'integraciones', 'integraciones'), 'stock');
    expect(enter(picked, 'online', 'webs-y-tiendas')).toMatchObject({
      problemId: 'stock',
      problemChosen: true,
      origin: 'webs-y-tiendas'
    });
    expect(enter(picked, null, 'sistemas-de-gestion')).toMatchObject({ problemId: 'stock', problemChosen: true });
  });
  it('what the URL brought outlives every later page, even when the page entry ran first', () => {
    const landed = init(enter(initialProblemState, 'integraciones', 'integraciones'), 'turnos', 'mail');
    expect(landed).toMatchObject({ problemId: 'turnos', problemChosen: true, origin: 'mail' });
    expect(enter(landed, 'online', 'webs-y-tiendas')).toEqual(landed);
    expect(enter(landed, null, 'sistemas-de-gestion')).toEqual(landed);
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
