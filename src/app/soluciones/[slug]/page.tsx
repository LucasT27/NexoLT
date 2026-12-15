import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SolutionPage } from '@/components/solutions/solution-page';
import { projectsForSolution } from '@/content/projects';
import { getSolution, solutionPath, solutions } from '@/content/solutions';
import { openGraphBase } from '@/lib/metadata';

type SolutionRouteProps = { params: Promise<{ slug: string }> };

// The four solutions are built ahead; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return solutions.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: SolutionRouteProps): Promise<Metadata> {
  const solution = getSolution((await params).slug);
  if (!solution) notFound();

  const title = `${solution.title} · SDT`;
  const description = solution.intro;
  const url = solutionPath(solution.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    // Its own og:title/og:url, so a shared link doesn't read as the home.
    openGraph: { ...openGraphBase, title, description, url }
  };
}

/** /soluciones/<slug>: the solution's page, with its published projects. */
export default async function SolutionRoute({ params }: SolutionRouteProps) {
  const solution = getSolution((await params).slug);
  if (!solution) notFound();

  return <SolutionPage solution={solution} projects={projectsForSolution(solution.slug)} />;
}
