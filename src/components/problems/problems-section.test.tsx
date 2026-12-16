import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { problems, type ProblemId } from '@/content/problems';
import { ProblemsSection } from './problems-section';

function cardOf(id: ProblemId) {
  const problem = problems.find((p) => p.id === id);
  if (!problem) throw new Error(`Missing problem: ${id}`);
  const card = screen.getByRole('heading', { level: 3, name: problem.phrase }).closest('li');
  if (!card) throw new Error(`No card for ${id}`);
  return { card, problem };
}

describe('ProblemsSection', () => {
  it('is labelled by its heading', () => {
    const { container } = render(<ProblemsSection />);
    const section = container.querySelector('#problemas');
    expect(section).toHaveAttribute('aria-labelledby', 'problemas-title');
    expect(screen.getByRole('heading', { level: 2, name: '¿Te pasa algo de esto?' })).toHaveAttribute('id', 'problemas-title');
  });

  it('shows one card per problem, each with its phrase as a heading', () => {
    const { container } = render(<ProblemsSection />);
    expect(container.querySelectorAll('.problems__card')).toHaveLength(8);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(8);
    for (const problem of problems) {
      const { card } = cardOf(problem.id);
      expect(within(card).getByText(problem.outcome)).toBeInTheDocument();
    }
  });

  it.each([
    ['stock', '/soluciones/sistemas-de-gestion'],
    ['numeros', '/soluciones/sistemas-de-gestion'],
    ['integraciones', '/soluciones/integraciones'],
    ['online', '/soluciones/webs-y-tiendas'],
    ['repetitivo', '/soluciones/automatizaciones']
  ] as const)('links the %s card to %s', (id, href) => {
    render(<ProblemsSection />);
    const { card } = cardOf(id);
    expect(within(card).getByRole('link')).toHaveAttribute('href', href);
  });

  it('names the solution in the link text', () => {
    render(<ProblemsSection />);
    const { card } = cardOf('online');
    expect(within(card).getByRole('link', { name: 'Ver webs y tiendas' })).toBeInTheDocument();
  });
});
