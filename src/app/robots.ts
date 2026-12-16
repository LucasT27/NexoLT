import type { MetadataRoute } from 'next';
import { isIndexable, siteUrl } from '@/lib/site-url';

/** Everything is open on production; test deploys stay out of search engines. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${base}/sitemap.xml`, host: base };
}
