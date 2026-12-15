'use client';

import { useEffect, useRef, useState } from 'react';
import { processSteps } from '@/content/site';
import { useMotionAllowed } from '@/lib/use-motion-allowed';

/**
 * The four steps light up one after another as they enter the viewport
 * (no scroll pinning). Without motion, or before the client knows the
 * preference, every step is lit: the server HTML is the final state.
 * Steps only dim once the observer has first reported, so a page that
 * opens on this section (/implementacion redirects to /#proceso) keeps the
 * steps in view lit instead of flashing lit, dim, lit.
 */
export function ProcessSteps() {
  const motionAllowed = useMotionAllowed();
  const [observed, setObserved] = useState(false);
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set());
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const armed = motionAllowed && observed;

  useEffect(() => {
    if (!motionAllowed || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setObserved(true);
        const seen = entries.filter((e) => e.isIntersecting).map((e) => Number((e.target as HTMLElement).dataset.index));
        if (seen.length === 0) return;
        setLit((prev) => {
          const next = new Set(prev);
          // A step in view also lights the ones before it: scrolling past is still a sequence.
          for (const index of seen) for (let i = 0; i <= index; i++) next.add(i);
          return next;
        });
        for (const e of entries) if (e.isIntersecting) observer.unobserve(e.target);
      },
      { rootMargin: '0px 0px -15% 0px', threshold: 0.2 }
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => {
      observer.disconnect();
      setObserved(false);
    };
  }, [motionAllowed]);

  return (
    <ol className="process__steps" data-armed={armed}>
      {processSteps.map((step, index) => (
        <li
          key={step.title}
          ref={(el) => {
            refs.current[index] = el;
          }}
          className="process__step"
          data-index={index}
          data-lit={!armed || lit.has(index)}
        >
          <span className="process__node mono-label" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="process__title">{step.title}</h3>
          <p className="process__text">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
