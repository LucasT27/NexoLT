'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { problems, type ProblemId } from '@/content/problems';

export type ProblemPickerProps = { value: ProblemId; onChange: (id: ProblemId) => void };

/** Breathing room kept between the checked option and the scroller's edge. */
const EDGE_PAD = 16;

/**
 * Single-choice list of problems (ARIA radiogroup). Arrow keys move and
 * select, Home/End jump to the ends, and only the checked option is in the
 * tab order (roving tabindex). From 1024px it is a vertical list; below,
 * a horizontal scroller that scrolls inside its own box.
 */
export function ProblemPicker({ value, onChange }: ProblemPickerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef(new Map<ProblemId, HTMLButtonElement>());

  const selectAt = (index: number) => {
    const next = problems[(index + problems.length) % problems.length];
    onChange(next.id);
    optionRefs.current.get(next.id)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        selectAt(index + 1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        selectAt(index - 1);
        break;
      case 'Home':
        selectAt(0);
        break;
      case 'End':
        selectAt(problems.length - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  // When the problem changes from elsewhere (hero chips, ?problema=), bring
  // the checked option into the horizontal scroller's view. Only the list
  // scrolls, never the page, so a pick in the hero does not jump the page.
  // Instant: the scroller is off screen whenever this has work to do.
  useEffect(() => {
    const list = listRef.current;
    const item = optionRefs.current.get(value);
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    const start = item.offsetLeft - EDGE_PAD;
    const end = item.offsetLeft + item.offsetWidth + EDGE_PAD - list.clientWidth;
    if (start < list.scrollLeft) list.scrollLeft = start;
    else if (end > list.scrollLeft) list.scrollLeft = end;
  }, [value]);

  return (
    <div ref={listRef} className="picker" role="radiogroup" aria-label="¿Qué te pasa hoy?">
      {problems.map((problem, index) => {
        const checked = problem.id === value;
        return (
          <button
            key={problem.id}
            ref={(node) => {
              if (node) optionRefs.current.set(problem.id, node);
              else optionRefs.current.delete(problem.id);
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="picker__option"
            onClick={() => onChange(problem.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span className="picker__dot" aria-hidden="true" />
            {problem.phrase}
          </button>
        );
      })}
    </div>
  );
}
