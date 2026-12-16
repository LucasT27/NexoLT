'use client';

import { useState } from 'react';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { projectAddress, type Project } from '@/content/projects';
import { ProjectShowcase } from './project-showcase';

type PortfolioSectionProps = { projects: readonly Project[]; title: string; intro?: string };

const SHOWCASE_ID = 'proyectos-vista';

/**
 * The published projects, one at a time in device frames. Several projects
 * get a list to choose from (beside the showcase from 1024px, a horizontal
 * scroller above it below that); a single one shows alone. With nothing
 * published the section is not rendered at all.
 */
export function PortfolioSection({ projects, title, intro }: PortfolioSectionProps) {
  const [selectedSlug, setSelectedSlug] = useState(projects[0]?.slug);

  if (projects.length === 0) return null;
  const selected = projects.find((project) => project.slug === selectedSlug) ?? projects[0];
  const hasList = projects.length > 1;

  return (
    <section id="proyectos" className="portfolio section section--tint" aria-labelledby="proyectos-title">
      <div className="shell">
        <SectionHeading id="proyectos-title" title={title} intro={intro} />
        <Reveal>
          <div className={hasList ? 'portfolio__layout portfolio__layout--list' : 'portfolio__layout'}>
            {hasList ? (
              <div className="portfolio__side">
                <p className="portfolio__count">{projects.length} proyectos</p>
                <div className="portfolio__list" role="group" aria-label="Elegí un proyecto">
                  {projects.map((project) => (
                    <button
                      key={project.slug}
                      type="button"
                      className="portfolio__option"
                      aria-pressed={project.slug === selected.slug}
                      aria-controls={SHOWCASE_ID}
                      onClick={() => setSelectedSlug(project.slug)}
                    >
                      <span className="portfolio__option-text">
                        <span className="portfolio__option-name">{project.name}</span>{' '}
                        {/* The domain says it is live; an internal system has none, so its rubro. */}
                        <span className="portfolio__option-meta">{project.url ? projectAddress(project) : project.rubro}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <div id={SHOWCASE_ID} className="portfolio__stage">
              {/* Keyed: a new project starts on fresh screens, scrolled to the top. */}
              <ProjectShowcase key={selected.slug} project={selected} />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
