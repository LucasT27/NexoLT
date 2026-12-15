'use client';

import { getProblem } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { useProblemState } from '@/lib/problem-state';
import { FlowDiagram2D } from './flow-diagram-2d';
import { HERO_DIAGRAM_ID } from './ids';

/**
 * The hero's visual slot: the chosen problem drawn as a flow, with the
 * illustrative note as its caption.
 */
export function HeroStage() {
  const { state } = useProblemState();
  const motionAllowed = useMotionAllowed();

  return (
    <figure id={HERO_DIAGRAM_ID} className="hero-stage">
      <FlowDiagram2D problem={getProblem(state.problemId)} animated={motionAllowed} />
      <figcaption className="illustrative-note">{illustrativeNote}</figcaption>
    </figure>
  );
}
