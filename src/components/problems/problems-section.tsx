import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { problems } from '@/content/problems';
import { solutionForProblem, solutionPath } from '@/content/solutions';

/**
 * "¿Te pasa algo de esto?": the everyday problems in the visitor's own words,
 * each with what changes and a link to the solution that covers it.
 */
export function ProblemsSection() {
  return (
    <section id="problemas" className="problems section section--alt" aria-labelledby="problemas-title">
      <div className="shell">
        <SectionHeading
          id="problemas-title"
          title="¿Te pasa algo de esto?"
          intro="Algunas trabas de todos los días. Elegí la que se parezca a la tuya."
        />
        <Reveal>
          <ul className="problems__grid">
            {problems.map((problem) => {
              const solution = solutionForProblem(problem.id);
              return (
                <li key={problem.id} className="problems__card card">
                  <h3 className="problems__phrase">{problem.phrase}</h3>
                  <p className="problems__outcome">{problem.outcome}</p>
                  <Link className="problems__link" href={solutionPath(solution.slug)}>
                    Ver {solution.title.toLowerCase()}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
