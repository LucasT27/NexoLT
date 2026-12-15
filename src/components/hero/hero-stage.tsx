'use client';

import { getProblem } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { useProblemState } from '@/lib/problem-state';
import { HeroVisual } from './hero-visual';
import { HERO_DIAGRAM_ID } from './ids';

/**
 * The hero's visual slot: the chosen problem drawn as a flow (2D, or 3D on
 * capable devices, in the same box), with the illustrative note as its
 * caption.
 */
export function HeroStage() {
  const { state } = useProblemState();

  return (
    <figure id={HERO_DIAGRAM_ID} className="hero-stage">
      <HeroVisual problem={getProblem(state.problemId)} />
      <figcaption className="illustrative-note">{illustrativeNote}</figcaption>
    </figure>
  );
}
