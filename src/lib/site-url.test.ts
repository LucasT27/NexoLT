import { afterEach, describe, expect, it, vi } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { isIndexable, siteUrl } from './site-url';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('siteUrl', () => {
  it("takes Netlify's URL without a trailing slash, else localhost", () => {
    expect(siteUrl({ URL: 'https://sdt.com.ar/' })).toBe('https://sdt.com.ar');
    expect(siteUrl({ URL: 'https://sdt.com.ar' })).toBe('https://sdt.com.ar');
    expect(siteUrl({})).toBe('http://localhost:3000');
  });
});

describe('isIndexable', () => {
  it('is true on production and local builds only', () => {
    expect(isIndexable({ CONTEXT: 'production' })).toBe(true);
    expect(isIndexable({})).toBe(true);
    expect(isIndexable({ CONTEXT: 'deploy-preview' })).toBe(false);
    expect(isIndexable({ CONTEXT: 'branch-deploy' })).toBe(false);
  });
});

describe('robots.txt and sitemap.xml', () => {
  it('open the production site and point to the sitemap on its domain', () => {
    vi.stubEnv('URL', 'https://sdt.com.ar');
    vi.stubEnv('CONTEXT', 'production');
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://sdt.com.ar/sitemap.xml',
      host: 'https://sdt.com.ar'
    });
    expect(sitemap().map((entry) => entry.url)).toEqual([
      'https://sdt.com.ar/',
      'https://sdt.com.ar/soluciones/sistemas-de-gestion',
      'https://sdt.com.ar/soluciones/integraciones',
      'https://sdt.com.ar/soluciones/webs-y-tiendas',
      'https://sdt.com.ar/soluciones/automatizaciones',
      'https://sdt.com.ar/proyectos',
      'https://sdt.com.ar/contacto',
      'https://sdt.com.ar/privacidad'
    ]);
  });

  it('close a deploy preview to search engines', () => {
    vi.stubEnv('CONTEXT', 'deploy-preview');
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });
});
