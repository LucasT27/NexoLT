import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProblem } from '@/content/problems';
import { rubros } from '@/content/site';
import { ProblemProvider, useProblemState } from '@/lib/problem-state';
import { RubrosSection } from './rubros-section';

function Probe() {
  const { state } = useProblemState();
  return <output data-testid="probe">{`${state.problemId}|${state.problemChosen}`}</output>;
}

function renderSection() {
  return render(
    <ProblemProvider>
      <Probe />
      <RubrosSection />
    </ProblemProvider>
  );
}

describe('RubrosSection', () => {
  it('clicking a rubro selects its problem and points to #problemas', async () => {
    const user = userEvent.setup();
    renderSection();
    expect(screen.getByTestId('probe')).toHaveTextContent('stock|false');

    const link = screen.getByRole('link', { name: /Consorcios/ });
    expect(link).toHaveAttribute('href', '#problemas');
    await user.click(link);
    expect(screen.getByTestId('probe')).toHaveTextContent('consorcios|true');
  });

  it('renders one link per rubro, all to #problemas', () => {
    renderSection();
    for (const rubro of rubros) {
      expect(screen.getByRole('link', { name: new RegExp(rubro.label) })).toHaveAttribute('href', '#problemas');
    }
  });

  it('offers a typical problem per rubro, with no claim about how often it happens', () => {
    const { container } = renderSection();
    expect(screen.getByRole('heading', { level: 2, name: 'Elegí tu rubro' })).toBeInTheDocument();
    expect(screen.getByText('Cada uno lleva a un problema típico, antes y con sistema.')).toBeInTheDocument();
    for (const rubro of rubros) {
      const link = screen.getByRole('link', { name: new RegExp(rubro.label) });
      expect(link).toHaveTextContent(`«${getProblem(rubro.problemId).phrase}»`);
    }
    // The phrase in quotes says it: no repeated label on every card.
    expect(screen.queryByText('Problema típico')).not.toBeInTheDocument();
    expect(container.textContent ?? '').not.toMatch(/más se repite|se suele decir/i);
  });

  it('lists asociaciones y clubes without mentioning CannaERP', () => {
    const { container } = renderSection();
    expect(screen.getByText('Asociaciones y clubes')).toBeInTheDocument();
    expect(container.textContent ?? '').not.toMatch(/canna/i);
  });

  it('closes with a link to #contacto', () => {
    renderSection();
    expect(screen.getByRole('link', { name: /Escribí igual/ })).toHaveAttribute('href', '#contacto');
  });
});
