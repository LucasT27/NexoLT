import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { processSteps } from '@/content/site';
import { ProcessSteps } from './process-steps';

describe('ProcessSteps', () => {
  it('lists the steps in order, each with its title and what happens', () => {
    render(<ProcessSteps />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');

    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(processSteps.length);
    processSteps.forEach((step, index) => {
      expect(within(items[index]).getByRole('heading', { level: 3, name: step.title })).toBeInTheDocument();
      expect(within(items[index]).getByText(step.text)).toBeInTheDocument();
    });
  });

  it('is a plain list: no step numbers and no state that changes on scroll', () => {
    const { container } = render(<ProcessSteps />);
    expect(container.textContent).not.toMatch(/\b0[1-9]\b/);
    expect(screen.getByRole('list')).not.toHaveAttribute('data-armed');
    for (const item of screen.getAllByRole('listitem')) expect(item).not.toHaveAttribute('data-lit');
  });
});
