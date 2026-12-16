'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { ChevronRight, CodeXml, LifeBuoy, PenTool, Search, type LucideIcon } from 'lucide-react';
import { processSteps } from '@/content/site';
import { STEP_ART } from './step-art';

const STEP_ICONS: readonly LucideIcon[] = [Search, PenTool, CodeXml, LifeBuoy];

/** Beam diameter, in px: keep in step with `.step__beam` in globals.css. */
const BEAM_SIZE = 360;

function matches(query: string): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/**
 * The flashlight. Without JS (or with reduced motion, or no IntersectionObserver)
 * every card shows lit and still. Otherwise each card is "armed" (dark) and
 * lights up once, when it crosses the middle band of the viewport; on devices
 * with a mouse, the beam of a lit card then follows the pointer.
 */
function useFlashlight(listRef: React.RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === 'undefined' || matches('(prefers-reduced-motion: reduce)')) return;

    const cards = Array.from(list.querySelectorAll<HTMLElement>('.step'));
    const aim = matches('(hover: hover) and (pointer: fine)');
    const cleanups: Array<() => void> = [];

    for (const card of cards) {
      card.dataset.armed = 'true';

      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          card.dataset.lit = 'true';
          observer.disconnect();
        },
        { rootMargin: '-30% 0px -30% 0px', threshold: 0 }
      );
      observer.observe(card);
      cleanups.push(() => {
        observer.disconnect();
        delete card.dataset.armed;
        delete card.dataset.lit;
      });

      const beam = card.querySelector<HTMLElement>('.step__beam');
      if (!aim || !beam) continue;

      let frame = 0;
      let point: { x: number; y: number } | null = null;
      const paint = () => {
        frame = 0;
        if (!point) return;
        const rect = card.getBoundingClientRect();
        const half = (beam.offsetWidth || BEAM_SIZE) / 2;
        beam.style.transform = `translate(${point.x - rect.left - half}px, ${point.y - rect.top - half}px)`;
      };
      const onMove = (event: PointerEvent) => {
        if (card.dataset.lit !== 'true') return;
        card.dataset.aim = 'on';
        point = { x: event.clientX, y: event.clientY };
        if (!frame) frame = requestAnimationFrame(paint);
      };
      const onLeave = () => {
        point = null;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        if (card.dataset.aim === 'on') card.dataset.aim = 'rest';
        beam.style.transform = '';
      };
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
        if (frame) cancelAnimationFrame(frame);
        beam.style.transform = '';
        delete card.dataset.aim;
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [listRef]);
}

/** The four steps, in order, numbered. From 1024px an arrow sits in each gap. */
export function ProcessSteps() {
  const listRef = useRef<HTMLOListElement>(null);
  useFlashlight(listRef);

  return (
    <ol className="steps" ref={listRef}>
      {processSteps.map((step, index) => {
        const Icon = STEP_ICONS[index];
        const Art = STEP_ART[index];
        // The stagger lives on the card itself, so the light pans 01 to 04.
        const style = { '--step-delay': `${index * 120}ms` } as CSSProperties;
        return (
          <li key={step.title} className="step" style={style}>
            <div className="step__surface">
              <Art />
              <span className="step__beam" aria-hidden="true" />
              <div className="step__content">
                <span className="step__number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="step__icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h4 className="step__title">{step.title}</h4>
                <p className="step__text">{step.text}</p>
              </div>
            </div>
            {index < processSteps.length - 1 ? <ChevronRight className="step__arrow" size={24} aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  );
}
