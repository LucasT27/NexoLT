import { solutions } from '@/content/solutions';

// The solution pages set their own openGraph (title, url), and Next then
// drops the image the root file convention adds; this gives them the same card.
export { default, alt, size, contentType } from '../../opengraph-image';

// This card is a route of its own under the dynamic segment, so the page's
// static params don't reach it: it lists the four slugs itself, to be
// generated at build time like the page.
export const dynamicParams = false;

export function generateStaticParams() {
  return solutions.map(({ slug }) => ({ slug }));
}
