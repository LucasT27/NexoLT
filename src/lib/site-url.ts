type Env = Record<string, string | undefined>;

/**
 * The site's public address, for canonicals, share previews, robots.txt and
 * the sitemap. Netlify sets URL at build time to the site's primary domain,
 * the custom one once it is added, so buying the domain needs no code
 * change. Local builds fall back to localhost.
 */
export function siteUrl(env: Env = process.env): string {
  return (env.URL || 'http://localhost:3000').replace(/\/+$/, '');
}

/**
 * Only the production site is offered to search engines. Netlify sets CONTEXT
 * to deploy-preview or branch-deploy on test builds; a local build has none.
 */
export function isIndexable(env: Env = process.env): boolean {
  return !env.CONTEXT || env.CONTEXT === 'production';
}
