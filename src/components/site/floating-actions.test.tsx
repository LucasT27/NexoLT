import { afterEach, describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { FloatingActions } from './floating-actions';

describe('FloatingActions', () => {
  afterEach(() => {
    window.scrollY = 0;
  });

  it('shows the WhatsApp button only with a number', () => {
    const { unmount } = render(<FloatingActions whatsapp={null} />);
    expect(screen.queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument();
    unmount();
    render(<FloatingActions whatsapp="https://wa.me/5491100000000" />);
    const link = screen.getByRole('link', { name: 'Escribir por WhatsApp (se abre en una pestaña nueva)' });
    expect(link).toHaveAttribute('href', 'https://wa.me/5491100000000');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('reveals "Volver arriba" after scrolling down', () => {
    render(<FloatingActions whatsapp={null} />);
    const up = screen.getByRole('link', { name: 'Volver arriba', hidden: true });
    // The target is <body id="top"> in layout.tsx (a fixed header cannot be scrolled to).
    expect(up).toHaveAttribute('href', '#top');
    expect(up).toHaveAttribute('data-visible', 'false');
    act(() => {
      window.scrollY = 700;
      fireEvent.scroll(window);
    });
    expect(up).toHaveAttribute('data-visible', 'true');
  });
});
