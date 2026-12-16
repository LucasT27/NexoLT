import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Kicker } from './kicker';

describe('Kicker', () => {
  it('reads only its words: the slashes are hidden from screen readers', () => {
    render(<Kicker>sistemas a medida</Kicker>);
    const p = screen.getByText('sistemas a medida', { exact: false });
    expect(p).toHaveClass('kicker');
    expect(p.querySelector('[aria-hidden="true"]')).toHaveTextContent('//');
  });
});
