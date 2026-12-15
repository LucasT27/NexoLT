'use client';

import { getProblem, heroProblemIds } from '@/content/problems';
import { useProblemState } from '@/lib/problem-state';
import { HERO_DIAGRAM_ID } from './hero-stage';

const LABEL_ID = 'hero-chips-label';

/** Problem chips under the headline. Choosing one feeds it into the diagram. */
export function HeroChips() {
  const { state, selectProblem } = useProblemState();

  return (
    <div className="hero-chips">
      <p id={LABEL_ID} className="hero-chips__label">
        Elegí lo que te pasa hoy
      </p>
      <div className="hero-chips__list" role="group" aria-labelledby={LABEL_ID}>
        {heroProblemIds.map((id) => {
          const pressed = state.problemId === id;
          return (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={pressed}
              aria-controls={HERO_DIAGRAM_ID}
              // Picking the problem already chosen again would reset the
              // modules switched on further down, so it does nothing.
              onClick={() => {
                if (!(pressed && state.problemChosen)) selectProblem(id);
              }}
            >
              <span className="chip__dot" aria-hidden="true" />
              {getProblem(id).phrase}
            </button>
          );
        })}
      </div>
    </div>
  );
}
