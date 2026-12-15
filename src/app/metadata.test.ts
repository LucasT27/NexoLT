import { describe, expect, it, vi } from 'vitest';
import { metadata as contactoMetadata } from './contacto/page';
import { metadata as rootMetadata } from './layout';
import { metadata as homeMetadata } from './page';

// next/font only works inside the Next compiler; the layout just needs the class names.
vi.mock('next/font/google', () => ({
  Archivo: () => ({ variable: 'font-sans' }),
  JetBrains_Mono: () => ({ variable: 'font-mono' })
}));

describe('route metadata', () => {
  it('root: shared Open Graph fields and no hard-coded image (opengraph-image.tsx supplies it)', () => {
    expect(rootMetadata.openGraph).toMatchObject({ siteName: 'NexoLT', locale: 'es_AR', type: 'website', url: '/' });
    expect(rootMetadata.openGraph).not.toHaveProperty('images');
    expect(rootMetadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('home: canonical / so the ?problema= and utm variants count as one page', () => {
    expect(homeMetadata.alternates).toEqual({ canonical: '/' });
  });

  it('/contacto: its own og:title and og:url, keeping the shared fields', () => {
    expect(contactoMetadata.alternates).toEqual({ canonical: '/contacto' });
    expect(contactoMetadata.openGraph).toMatchObject({
      title: 'Contacto · NexoLT',
      description: contactoMetadata.description,
      url: '/contacto',
      siteName: 'NexoLT',
      locale: 'es_AR',
      type: 'website'
    });
    expect(contactoMetadata.openGraph).not.toHaveProperty('images');
  });
});
