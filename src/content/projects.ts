import type { SolutionSlug } from './solutions';

export type Screenshot = { src: string; width: number; height: number };

export type Project = {
  slug: string;
  name: string;
  rubro: string;
  /** Public address; absent for internal systems. */
  url?: string;
  /** What the client needed to solve, in everyday words. No technical terms. */
  challenge: string;
  /** What was built, as a short overview. No technologies or technical details. */
  done: string;
  solutions: readonly SolutionSlug[];
  screenshots: { desktop: Screenshot; mobile: Screenshot };
  published: boolean;
};

/** Ships empty: entries come from the owner, with screenshots under /projects/<slug>/. */
export const projects: readonly Project[] = [];

export function publishedProjects(list: readonly Project[] = projects): Project[] {
  return list.filter((p) => p.published);
}

export function projectsForSolution(slug: SolutionSlug, list: readonly Project[] = projects): Project[] {
  return publishedProjects(list).filter((p) => p.solutions.includes(slug));
}

export function projectAddress(project: Project): string {
  if (!project.url) return project.name;
  try {
    return new URL(project.url).hostname.replace(/^www\./, '');
  } catch {
    return project.name;
  }
}
