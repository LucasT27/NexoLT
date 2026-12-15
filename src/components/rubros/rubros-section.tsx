'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/site/section-heading';
import { getProblem } from '@/content/problems';
import { rubros } from '@/content/site';
import { useProblemState } from '@/lib/problem-state';

/**
 * Section 05: a visitor from a given kind of business jumps to the problem
 * that usually fits. Each rubro is a plain link to #problemas that also
 * selects that problem in the shared state, so sections 01-03 follow. The
 * jump is instant under reduced motion (the global scroll-behavior rule).
 * Nothing here marks a rubro as "current": two rubros can share a problem.
 */
export function RubrosSection() {
  const { selectProblem } = useProblemState();

  return (
    <section id="rubros" className="rubros" aria-labelledby="rubros-title">
      <div className="shell">
        <SectionHeading
          id="rubros-title"
          eyebrow="Rubros"
          title="Pensado para tu rubro"
          intro="Cada negocio arranca por un lugar distinto. Elegí el tuyo y mirá el problema que más se repite."
        />
        <ul className="rubros__list">
          {rubros.map((rubro) => (
            <li key={rubro.id}>
              <a className="rubros__item" href="#problemas" onClick={() => selectProblem(rubro.problemId)}>
                <span className="rubros__name">{rubro.label}</span>
                <span className="rubros__hint">
                  <span className="mono-label">Se suele decir</span>
                  <span className="rubros__phrase">«{getProblem(rubro.problemId).phrase}»</span>
                </span>
                <ArrowUpRight className="rubros__arrow" size={18} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <p className="rubros__close">
          <span>¿Tu rubro no está?</span>
          <a className="rubros__close-link" href="#contacto">
            Escribí igual.
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </p>
      </div>
    </section>
  );
}
