import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContactSection } from '@/components/contact/contact-section';
import { PROJECTS_INTRO, ProjectsPage } from '@/components/portfolio/projects-page';
import { publishedClients } from '@/content/clients';
import { publishedProjects } from '@/content/projects';
import { openGraphBase } from '@/lib/metadata';

const title = 'Proyectos · SDT';

export const metadata: Metadata = {
  title,
  description: PROJECTS_INTRO,
  alternates: { canonical: '/proyectos' },
  // Its own og:title/og:url, so a shared link doesn't read as the home.
  openGraph: { ...openGraphBase, title, description: PROJECTS_INTRO, url: '/proyectos' }
};

/** /proyectos: reachable only once a project is published; otherwise a 404. */
export default function ProyectosPage() {
  const projects = publishedProjects();
  if (projects.length === 0) notFound();

  return (
    <>
      <ProjectsPage projects={projects} clients={publishedClients()} />
      <ContactSection />
    </>
  );
}
