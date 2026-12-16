import type { MetadataRoute } from 'next';
import { PRIVACY_PATH } from '@/content/legal';
import { publishedProjects } from '@/content/projects';
import { solutionPath, solutions } from '@/content/solutions';
import { siteUrl } from '@/lib/site-url';

/** Every page with content of its own; /proyectos only while it has projects. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    '/',
    ...solutions.map((solution) => solutionPath(solution.slug)),
    ...(publishedProjects().length > 0 ? ['/proyectos'] : []),
    '/contacto',
    PRIVACY_PATH
  ];
  return paths.map((path) => ({ url: path === '/' ? `${base}/` : `${base}${path}` }));
}
