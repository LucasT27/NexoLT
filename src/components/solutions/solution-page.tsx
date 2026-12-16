import Link from 'next/link';
import { ContactSection } from '@/components/contact/contact-section';
import { ModuleCard } from '@/components/modules/module-card';
import { PortfolioSection } from '@/components/portfolio/portfolio-section';
import { ServiceCard } from '@/components/services/service-card';
import { PageBand } from '@/components/site/page-band';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { getProblem } from '@/content/problems';
import type { Project } from '@/content/projects';
import { solutionModules, solutions, type Solution } from '@/content/solutions';
import { SolutionEntry } from './solution-entry';

type SolutionPageProps = {
  solution: Solution;
  /** Its published projects; none means no projects block. */
  projects: readonly Project[];
};

/**
 * A solution's page: a photo band with its title and intro, what usually
 * gets stuck (in the visitor's words, with the answer), what gets built
 * (the modules of its problems), its projects when there are any, the
 * other solutions, and the contact section, which knows the page.
 */
export function SolutionPage({ solution, projects }: SolutionPageProps) {
  const others = solutions.filter((other) => other.slug !== solution.slug);

  return (
    <>
      <PageBand
        headingId="solucion-title"
        kicker={solution.tagline}
        title={solution.title}
        intro={solution.intro}
        photo={solution.photo}
      />

      <section className="solution-problems section" aria-labelledby="solucion-trabas">
        <div className="shell">
          <Reveal>
            <SectionHeading id="solucion-trabas" title="Lo que se suele trabar" />
            <ul className="solution-problems__list">
              {solution.problemIds.map((id) => {
                const problem = getProblem(id);
                return (
                  <li key={id} className="solution-problems__item card">
                    <h3 className="solution-problems__phrase">{problem.phrase}</h3>
                    <p className="solution-problems__answer">{problem.solution}</p>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="solution-modules section section--alt" aria-labelledby="solucion-modulos">
        <div className="shell">
          <Reveal>
            <SectionHeading id="solucion-modulos" title="Qué se construye" />
            <ul className="module-grid">
              {solutionModules(solution).map((id) => (
                <ModuleCard key={id} id={id} headingLevel={3} />
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <PortfolioSection projects={projects} title={`Proyectos de ${solution.title.toLowerCase()}`} />

      <section className="solution-others section" aria-labelledby="otras-soluciones-title">
        <div className="shell">
          <Reveal>
            <SectionHeading id="otras-soluciones-title" title="Otras soluciones" />
            <ul className="services__cards services__cards--three">
              {others.map((other) => (
                <ServiceCard key={other.slug} solution={other} />
              ))}
            </ul>
            <p className="solution-others__all">
              <Link className="btn btn--outline" href="/#servicios">
                Ver todos los servicios
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      <SolutionEntry problemId={solution.contactProblem} origin={solution.slug} />
      <ContactSection />
    </>
  );
}
