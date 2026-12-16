import { describe, expect, it, vi } from 'vitest';
import { metadata as contactoMetadata } from './contacto/page';
import { metadata as rootMetadata, viewport } from './layout';
import { metadata as homeMetadata } from './page';
import { generateMetadata as solutionMetadata } from './soluciones/[slug]/page';

// next/font only works inside the Next compiler; the layout just needs the
// class names. The options each loader got are kept so they can be checked.
const fontOptions = vi.hoisted(() => ({} as Record<string, Record<string, unknown>>));
vi.mock('next/font/google', () => ({
  Montserrat: (options: Record<string, unknown>) => ((fontOptions.Montserrat = options), { variable: 'font-display' }),
  Open_Sans: (options: Record<string, unknown>) => ((fontOptions.Open_Sans = options), { variable: 'font-sans' }),
  JetBrains_Mono: (options: Record<string, unknown>) => ((fontOptions.JetBrains_Mono = options), { variable: 'font-mono' })
}));

describe('root layout fonts', () => {
  it('preloads Montserrat and Open Sans (the headline, the LCP element, and the body), not the mono labels font', () => {
    for (const name of ['Montserrat', 'Open_Sans']) {
      expect(fontOptions[name], name).toBeDefined();
      expect(fontOptions[name].preload, name).not.toBe(false);
      expect(fontOptions[name].display, name).toBe('swap');
    }
    expect(fontOptions.JetBrains_Mono).toMatchObject({ preload: false });
  });
});

describe('viewport', () => {
  it('colors the browser chrome with the deep navy, light scheme', () => {
    expect(viewport).toEqual({ themeColor: '#121b36', colorScheme: 'light' });
  });
});

describe('route metadata', () => {
  it('root: shared Open Graph fields and no hard-coded image (opengraph-image.tsx supplies it)', () => {
    expect(rootMetadata.title).toBe('SDT · Soluciones IT a medida para tu negocio');
    expect(rootMetadata.openGraph).toMatchObject({ siteName: 'SDT', locale: 'es_AR', type: 'website', url: '/' });
    expect(rootMetadata.openGraph).not.toHaveProperty('images');
    expect(rootMetadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('home: canonical / so the ?problema= and utm variants count as one page', () => {
    expect(homeMetadata.alternates).toEqual({ canonical: '/' });
  });

  it('/contacto: its own og:title and og:url, keeping the shared fields', () => {
    expect(contactoMetadata.alternates).toEqual({ canonical: '/contacto' });
    expect(contactoMetadata.openGraph).toMatchObject({
      title: 'Contacto · SDT',
      description: contactoMetadata.description,
      url: '/contacto',
      siteName: 'SDT',
      locale: 'es_AR',
      type: 'website'
    });
    expect(contactoMetadata.openGraph).not.toHaveProperty('images');
  });

  it('/soluciones/<slug>: its own title, description, canonical and og fields', async () => {
    const metadata = await solutionMetadata({ params: Promise.resolve({ slug: 'integraciones' }) });
    const description =
      'Las herramientas que ya usás, como MercadoLibre, MercadoPago y tus planillas, pasándose los datos solas.';
    expect(metadata.title).toBe('Integraciones · SDT');
    expect(metadata.description).toBe(description);
    expect(metadata.alternates).toEqual({ canonical: '/soluciones/integraciones' });
    // The image comes from soluciones/[slug]/opengraph-image.tsx, not from here.
    expect(metadata.openGraph).toEqual({
      siteName: 'SDT',
      locale: 'es_AR',
      type: 'website',
      title: 'Integraciones · SDT',
      description,
      url: '/soluciones/integraciones'
    });
    expect(JSON.stringify(metadata)).not.toMatch(/nexo/i);
  });

  it('names the brand only as SDT (the site URL is left as it is)', () => {
    for (const metadata of [rootMetadata, homeMetadata, contactoMetadata]) {
      const { metadataBase: _url, ...text } = metadata;
      expect(JSON.stringify(text)).not.toMatch(/nexo/i);
    }
  });
});
