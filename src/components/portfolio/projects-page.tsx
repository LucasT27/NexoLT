import { ClientsMarquee } from '@/components/clients/clients-marquee';
import { PageBand } from '@/components/site/page-band';
import { Reveal } from '@/components/site/reveal';
import type { Client } from '@/content/clients';
import type { Project } from '@/content/projects';
import { ProjectShowcase } from './project-showcase';

export const PROJECTS_INTRO = 'Sistemas en uso, mostrados con datos ficticios.';

/**
 * The /proyectos page body: a band, the clients' logos running under it,
 * a small index of pills (only when there are several), then every project
 * stacked as a block of its own. From
 * 1024px the sides alternate (devices left, then right, and so on).
 */
export function ProjectsPage({
  projects,
  clients = []
}: {
  projects: readonly Project[];
  clients?: readonly Client[];
}) {
  return (
    <>
      <PageBand
        headingId="proyectos-title"
        kicker="trabajos realizados"
        title="Proyectos"
        intro={PROJECTS_INTRO}
        photo="/photos/hero-escritorio.jpg"
      />
      <ClientsMarquee clients={clients} />
      <section className="projects section section--tint" aria-labelledby="proyectos-title">
        <div className="shell">
          {projects.length > 1 ? (
            <nav className="projects__index" aria-label="Índice de proyectos">
              <ul className="projects__index-list">
                {projects.map((project) => (
                  <li key={project.slug}>
                    <a className="projects__index-link" href={`#${project.slug}`}>
                      {project.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {projects.map((project, index) => (
            <Reveal key={project.slug} className="projects__item">
              <article id={project.slug} className={index % 2 === 1 ? 'projects__block projects__block--flip' : 'projects__block'}>
                <ProjectShowcase project={project} headingLevel="h2" />
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
