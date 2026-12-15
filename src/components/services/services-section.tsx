import Link from 'next/link';
import { SectionHeading } from '@/components/site/section-heading';
import { getProblem } from '@/content/problems';
import { solutionPath, solutions } from '@/content/solutions';

/**
 * The four solutions, right after the hero: one stacked list, a rule
 * between rows. Each title is the link to its page, and the problems it
 * answers, in the visitor's words, are the list it labels.
 */
export function ServicesSection() {
  return (
    <section id="servicios" className="services" aria-labelledby="servicios-title">
      <div className="shell">
        <SectionHeading id="servicios-title" title="Qué se puede resolver" />
        <ul className="services__list">
          {solutions.map((solution) => {
            const titleId = `servicios-${solution.slug}`;
            return (
              <li key={solution.slug} className="services__item">
                <h3 id={titleId} className="services__title">
                  <Link className="services__link" href={solutionPath(solution.slug)}>
                    {solution.title}
                  </Link>
                </h3>
                <ul className="services__problems" aria-labelledby={titleId}>
                  {solution.problemIds.map((id) => (
                    <li key={id}>{getProblem(id).phrase}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
