'use client';

import { getProblem } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { useProblemState } from '@/lib/problem-state';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { FlowDiagram2D } from './flow-diagram-2d';

export const HERO_DIAGRAM_ID = 'hero-diagrama';

/**
 * The hero's visual slot: the chosen problem drawn as a flow, with the
 * illustrative note as its caption. Task 5 swaps FlowDiagram2D for
 * HeroVisual here (same box), which keeps the 2D diagram as its fallback.
 */
export function HeroStage() {
  const { state } = useProblemState();
  const animated = useMotionAllowed();

  return (
    <figure id={HERO_DIAGRAM_ID} className="hero-stage">
      <FlowDiagram2D problem={getProblem(state.problemId)} animated={animated} />
      <figcaption className="illustrative-note">{illustrativeNote}</figcaption>
    </figure>
  );
}
