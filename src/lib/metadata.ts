import type { Metadata } from 'next';

/**
 * Open Graph fields every route shares. Next replaces a parent's whole
 * `openGraph` object when a page sets its own, so each page spreads this and
 * adds its title, description and url. The image is not listed: it comes
 * from the opengraph-image file convention, and a page with its own
 * `openGraph` loses the parent's image, so it needs its own file too (see
 * src/app/contacto/opengraph-image.tsx).
 */
export const openGraphBase = {
  siteName: 'NexoLT',
  locale: 'es_AR',
  type: 'website'
} as const satisfies NonNullable<Metadata['openGraph']>;
