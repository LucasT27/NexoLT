import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { processSteps } from '@/content/site';
import { ProcessSteps } from './process-steps';

describe('ProcessSteps', () => {
  it('numbers the four steps in order, with the number hidden from screen readers', () => {
    const { container } = render(<ProcessSteps />);
    const list = container.querySelector('ol.steps') as HTMLElement;
    expect(list).not.toBeNull();

    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)).toEqual([
      'Diagnóstico',
      'Diseño',
      'Desarrollo',
      'Acompañamiento'
    ]);
    processSteps.forEach((step, index) => expect(within(items[index]).getByText(step.text)).toBeInTheDocument());

    const number = items[0].querySelector('.step__number');
    expect(number).toHaveTextContent('01');
    expect(number).toHaveAttribute('aria-hidden', 'true');
  });
});
