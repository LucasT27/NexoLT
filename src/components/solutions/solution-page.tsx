import Link from 'next/link';
import { ContactSection } from '@/components/contact/contact-section';
import { MODULE_ICONS } from '@/components/modules/module-icons';
import { PortfolioSection } from '@/components/portfolio/portfolio-section';
import { SectionHeading } from '@/components/site/section-heading';
import { getModule } from '@/content/modules';
import { getProblem } from '@/content/problems';
import type { Project } from '@/content/projects';
import { solutionModules, solutionPath, solutions, type Solution } from '@/content/solutions';
import { SolutionEntry } from './solution-entry';

type SolutionPageProps = {
  solution: Solution;
  /** Its published projects; none means no projects block. */
  projects: readonly Project[];
};

/**
 * A solution's page, text first: its title and intro, what usually gets
 * stuck (in the visitor's words, with the answer), what gets built (the
 * modules of its problems), its projects when there are any, the other
 * solutions, and the contact section, which knows the page.
 */
export function SolutionPage({ solution, projects }: SolutionPageProps) {
  const others = solutions.filter((other) => other.slug !== solution.slug);

  return (
    <>
      <section className="solution" aria-labelledby="solucion-title">
        <div className="shell">
          <SectionHeading id="solucion-title" level={1} title={solution.title} intro={solution.intro} />
          <div className="solution__parts">
            <div>
              <h2 id="solucion-trabas" className="solution__part-title">
                Lo que se suele trabar
              </h2>
              <ul className="solution__problems" aria-labelledby="solucion-trabas">
                {solution.problemIds.map((id) => {
                  const problem = getProblem(id);
                  return (
                    <li key={id} className="solution__problem">
                      <p className="solution__phrase">{problem.phrase}</p>
                      <p className="solution__answer">{problem.solution}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h2 id="solucion-modulos" className="solution__part-title">
                Qué se construye
              </h2>
              <ul className="solution__modules" aria-labelledby="solucion-modulos">
                {solutionModules(solution).map((id) => {
                  const Icon = MODULE_ICONS[id];
                  return (
                    <li key={id} className="solution__module">
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                      {getModule(id).label}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <PortfolioSection projects={projects} title={`Proyectos de ${solution.title.toLowerCase()}`} />

      <nav className="solution-nav" aria-labelledby="otras-soluciones-title">
        <div className="shell solution-nav__inner">
          <h2 id="otras-soluciones-title" className="solution-nav__title">
            Otras soluciones
          </h2>
          <ul className="solution-nav__list">
            {others.map((other) => (
              <li key={other.slug}>
                <Link className="solution-nav__link" href={solutionPath(other.slug)}>
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link className="solution-nav__all" href="/#servicios">
            Ver todos los servicios
          </Link>
        </div>
      </nav>

      <SolutionEntry problemId={solution.contactProblem} origin={solution.slug} />
      <ContactSection />
    </>
  );
}
