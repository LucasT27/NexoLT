'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/site/section-heading';
import { getProblem, type ProblemId } from '@/content/problems';
import { useProblemState } from '@/lib/problem-state';
import { ProblemPicker } from './problem-picker';
import { SystemMockup, type MockupMode } from './system-mockup';

/** Share of the mockup that has to be on screen before the autoplay counts down. */
const AUTOPLAY_RATIO = 0.4;
/** How long the chaos stays up before the system takes over. */
const AUTOPLAY_DELAY_MS = 2500;
/** Browsers report threshold crossings with a little rounding. */
const RATIO_SLACK = 0.01;

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Section 02: pick the problem that matches yours and compare "Antes" with
 * "Con sistema". It plays itself once (chaos first, then the system) when
 * the mockup comes into view, unless the visitor already took the controls.
 * The problem is the shared one: the hero chips and this picker move together.
 */
export function ProblemsSection() {
  const { state, selectProblem } = useProblemState();
  const problem = getProblem(state.problemId);
  const [mode, setMode] = useState<MockupMode>('antes');
  const stageRef = useRef<HTMLDivElement>(null);
  const touchedRef = useRef(false);
  const stopAutoplayRef = useRef<() => void>(() => {});

  useEffect(() => {
    // Reduced motion: no show, the solved state from the start.
    if (prefersReducedMotion()) {
      setMode('con-sistema');
      return;
    }
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver !== 'function') return;

    let timer: number | undefined;
    const cancelTimer = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || touchedRef.current) return;
        const inView = entry.isIntersecting && entry.intersectionRatio >= AUTOPLAY_RATIO - RATIO_SLACK;
        // Scrolled away before the switch: wait for the next look.
        if (!inView) return cancelTimer();
        if (timer !== undefined) return;
        timer = window.setTimeout(() => {
          timer = undefined;
          observer.disconnect();
          setMode('con-sistema');
        }, AUTOPLAY_DELAY_MS);
      },
      { threshold: [0, AUTOPLAY_RATIO] }
    );
    observer.observe(stage);

    const stop = () => {
      cancelTimer();
      observer.disconnect();
    };
    stopAutoplayRef.current = stop;
    return stop;
  }, []);

  const takeControl = () => {
    touchedRef.current = true;
    stopAutoplayRef.current();
  };

  const pickProblem = (id: ProblemId) => {
    takeControl();
    selectProblem(id);
  };

  const changeMode = (next: MockupMode) => {
    takeControl();
    setMode(next);
  };

  return (
    <section id="problemas" className="problems tech-grid" aria-labelledby="problemas-title">
      <div className="shell">
        <SectionHeading
          id="problemas-title"
          eyebrow="Simulador"
          title="¿Qué te pasa hoy?"
          intro="Elegí lo que más se parece a tu día a día y mirá cómo cambia con un sistema pensado para tu negocio."
        />
        <div className="problems__layout">
          <ProblemPicker value={state.problemId} onChange={pickProblem} />
          <div ref={stageRef} className="problems__stage">
            <SystemMockup problem={problem} mode={mode} onModeChange={changeMode} />
            <div className="problems__cta">
              <p className="problems__cta-text">¿Te suena? Contá cómo es en tu negocio.</p>
              <a className="btn btn--primary" href="#contacto" onClick={() => selectProblem(problem.id)}>
                Me pasa esto
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
