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

  it('can carry the page title as an h1 on /contacto', () => {
    renderSection({ titleLevel: 1 });
    expect(screen.getByRole('heading', { level: 1, name: 'Contá qué se traba en tu negocio' })).toBeInTheDocument();
  });

  it('closes with who reads the inquiry, after the form and the profiles', () => {
    renderSection();
    const close = screen.getByText(onePersonClose);
    const submit = screen.getByRole('button', { name: 'Enviar consulta' });
    expect(submit.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const profiles = screen.getByRole('list', { name: 'Redes' });
    expect(profiles.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // It no longer sits as a side note under a label.
    expect(screen.queryByText('Respuesta')).not.toBeInTheDocument();
  });

  it('links the social profiles in a new tab, saying so', () => {
    renderSection();
    for (const [label, href] of socialLinks) {
      const link = screen.getByRole('link', { name: `${label} (se abre en una pestaña nueva)` });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('offers WhatsApp only with a number', () => {
    const { unmount } = renderSection({ whatsapp: null });
    expect(screen.queryByText('Escribir por WhatsApp')).toBeNull();
    expect(screen.queryByText('WhatsApp')).toBeNull();
    unmount();

    renderSection({ whatsapp: 'https://wa.me/5491112345678' });
    const link = screen.getByRole('link', { name: 'Escribir por WhatsApp (se abre en una pestaña nueva)' });
    expect(link).toHaveAttribute('href', 'https://wa.me/5491112345678');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // In the aside with the profiles, before the close.
    const close = screen.getByText(onePersonClose);
    expect(link.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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
