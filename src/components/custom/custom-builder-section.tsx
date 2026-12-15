'use client';

import { useId } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { SectionHeading } from '@/components/site/section-heading';
import { getProblem } from '@/content/problems';
import { useProblemState } from '@/lib/problem-state';
import { AssembledMockup } from './assembled-mockup';
import { ModuleToggles } from './module-toggles';

/**
 * Section 03: the visitor switches modules on and off and watches their own
 * system assemble. The modules are the shared ones: they start as the
 * suggestions of the problem picked in sections 01/02, and the visitor's
 * edits travel with the contact form later.
 */
export function CustomBuilderSection() {
  const { state, toggleModule } = useProblemState();
  const mockupId = useId();
  const problem = getProblem(state.problemId);

  return (
    <section id="a-medida" className="builder tech-grid" aria-labelledby="a-medida-title">
      <div className="shell">
        <SectionHeading
          id="a-medida-title"
          eyebrow="Configurador"
          title="Armalo a tu manera"
          intro="Prendé y apagá módulos y mirá cómo se arma tu sistema: solo con lo que tu negocio necesita."
        />
        <div className="builder__layout">
          <div className="builder__controls">
            <p className="builder__origin">
              <span className="mono-label">Punto de partida</span>
              <span className="builder__origin-phrase">
                <span className="builder__origin-dot" aria-hidden="true" />
                {problem.phrase}
              </span>
            </p>
            <ModuleToggles active={state.modules} onToggle={toggleModule} controls={mockupId} />
            <p className="builder__more">
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              ¿Falta alguno? Se puede sumar cualquier otro módulo que tu negocio necesite.
            </p>
          </div>
          <div className="builder__stage">
            <AssembledMockup id={mockupId} moduleIds={state.modules} />
            <div className="builder__cta">
              <p className="builder__cta-text">Esto es un ejemplo. El tuyo se diseña con vos.</p>
              <a className="btn btn--primary" href="#contacto">
                Contá qué necesitás
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
