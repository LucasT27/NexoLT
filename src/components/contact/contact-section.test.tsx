import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { onePersonClose, socialLinks } from '@/content/site';
import { ProblemProvider } from '@/lib/problem-state';
import { ContactSection } from './contact-section';

function renderSection(props: Parameters<typeof ContactSection>[0] = {}) {
  return render(
    <ProblemProvider>
      <ContactSection {...props} />
    </ProblemProvider>
  );
}

describe('ContactSection', () => {
  it('is the #contacto landmark, named by its heading, with the form inside', () => {
    renderSection();
    const section = screen.getByRole('region', { name: 'Contá qué se traba en tu negocio' });
    expect(section).toHaveAttribute('id', 'contacto');
    expect(within(section).getByRole('heading', { level: 2, name: 'Contá qué se traba en tu negocio' })).toBeInTheDocument();
    expect(within(section).getByRole('button', { name: 'Enviar consulta' })).toBeInTheDocument();
  });

  it('titles itself unless the page already does', () => {
    const { container, unmount } = renderSection();
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'contacto-title');
    expect(container.querySelector('#contacto')).toHaveAttribute('aria-labelledby', 'contacto-title');
    unmount();

    const second = renderSection({ headingId: 'x' });
    expect(screen.queryByRole('heading')).toBeNull();
    expect(second.container.querySelector('#contacto')).toHaveAttribute('aria-labelledby', 'x');
  });

  it('closes with who reads the inquiry, after the form', () => {
    renderSection();
    const close = screen.getByText(onePersonClose);
    const submit = screen.getByRole('button', { name: 'Enviar consulta' });
    expect(submit.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('lists the real channels as cards: WhatsApp only with a number, then LinkedIn and Instagram', () => {
    const { unmount } = renderSection({ whatsapp: null });
    expect(screen.queryByText('Escribir por WhatsApp')).toBeNull();
    expect(screen.queryByText('WhatsApp')).toBeNull();
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(socialLinks.length);
    for (const [label, href] of socialLinks) {
      const link = screen.getByRole('link', { name: `Ver perfil de ${label} (se abre en una pestaña nueva)` });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    unmount();

    renderSection({ whatsapp: 'https://wa.me/5491100000000' });
    const link = screen.getByRole('link', { name: 'Escribir por WhatsApp (se abre en una pestaña nueva)' });
    expect(link).toHaveAttribute('href', 'https://wa.me/5491100000000');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('WhatsApp')).toBeInTheDocument();
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(socialLinks.length + 1);
  });

  it('shows no WhatsApp at launch, while the number is empty', () => {
    renderSection();
    expect(screen.queryByText('Escribir por WhatsApp')).toBeNull();
  });

  it('speaks to the visitor, never as "nosotros" or in first person', () => {
    const { container } = renderSection();
    const text = container.textContent ?? '';
    expect(text).not.toMatch(/\b(nosotros|nuestr[oa]s?|contanos|te respondemos|podemos|yo|contame)\b/i);
  });
});
