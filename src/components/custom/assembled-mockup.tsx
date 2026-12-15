'use client';

import { useId, type Ref } from 'react';
import { AnimatePresence, motion, useIsPresent, type Transition } from 'framer-motion';
import { Plus } from 'lucide-react';
import { MODULE_ICONS } from '@/components/modules/module-icons';
import { modules, type ModuleId, type SystemModule } from '@/content/modules';
import { boardState, getProblem, type ProblemId } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { useMotionAllowed } from '@/lib/use-motion-allowed';

export type AssembledMockupProps = {
  /** The chosen problem: the board says how its chaos looks once solved. */
  problemId: ProblemId;
  moduleIds: ModuleId[];
  /** Id of the figure, so the toggles can point at it. */
  id?: string;
};

const EMPTY_STATE_TEXT = 'Prendé un módulo para ver cómo se arma tu sistema.';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/*
 * Motion: a module that comes on sweeps into the board from the left (the
 * way the system sweeps in over the chaos in section 02) and its menu entry
 * slides in; one that goes off fades out at once while the rest close the
 * gap. Leaving pieces pop out of the flow (popLayout), so the others move
 * right away and rapid toggling never waits on an exit. Every animation
 * starts from wherever the element is, so a toggle reversed halfway turns
 * back instead of jumping. Reduced motion: no layout animation, and pieces
 * appear and disappear at once.
 */
const ENTER: Transition = { duration: 0.24, ease: EASE_OUT };
const LEAVE: Transition = { duration: 0.14, ease: EASE_OUT };
const MOVE: Transition = { duration: 0.22, ease: EASE_OUT };
const STILL: Transition = { duration: 0 };

type PieceProps = { module: SystemModule; animated: boolean; ref?: Ref<HTMLLIElement> };

/** A module in the sidebar. While it leaves it is hidden from assistive tech. */
function MenuItem({ module, animated, active, ref }: PieceProps & { active: boolean }) {
  const isPresent = useIsPresent();
  const Icon = MODULE_ICONS[module.id];
  return (
    <motion.li
      ref={ref}
      className="app__module"
      data-active={active}
      aria-hidden={isPresent ? undefined : true}
      layout={animated ? 'position' : false}
      initial={animated ? { opacity: 0, x: -8 } : false}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, transition: animated ? LEAVE : STILL }}
      transition={animated ? { ...ENTER, layout: MOVE } : STILL}
    >
      <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
      {module.label}
    </motion.li>
  );
}

/** A module's tile on the board: its state in the illustrative system. */
function Tile({ module, state, animated, ref }: PieceProps & { state: string }) {
  const isPresent = useIsPresent();
  const Icon = MODULE_ICONS[module.id];
  return (
    <motion.li
      ref={ref}
      className="tile"
      aria-hidden={isPresent ? undefined : true}
      layout={animated ? 'position' : false}
      initial={animated ? { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' } : false}
      animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 0, scale: 0.96, transition: animated ? LEAVE : STILL }}
      transition={animated ? { ...ENTER, layout: MOVE } : STILL}
    >
      <span className="tile__name">
        <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
        {module.label}
      </span>
      <span className="tile__state">{state}</span>
    </motion.li>
  );
}

/** Dashed slot that follows the tiles around the board. Decorative. */
function OpenSlot({ animated, ref }: { animated: boolean; ref?: Ref<HTMLLIElement> }) {
  return (
    <motion.li
      ref={ref}
      className="tile tile--slot"
      aria-hidden="true"
      layout={animated ? 'position' : false}
      initial={animated ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: animated ? LEAVE : STILL }}
      transition={animated ? { ...ENTER, layout: MOVE } : STILL}
    >
      <Plus size={18} strokeWidth={1.5} />
    </motion.li>
  );
}

function countLabel(count: number): string {
  if (count === 0) return 'Sin módulos';
  return count === 1 ? '1 módulo' : `${count} módulos`;
}

/**
 * Fictitious, generic app assembled from the modules that are on: their
 * labels in the sidebar (catalog order) and a tile per module on the board,
 * saying what that module shows once the chosen problem is solved.
 * With none on, the board invites the visitor to switch one on. Below 768px
 * it sits in a phone frame, like the simulator. It always carries the
 * illustrative note.
 */
export function AssembledMockup({ problemId, moduleIds, id }: AssembledMockupProps) {
  const animated = useMotionAllowed();
  const problem = getProblem(problemId);
  const menuId = useId();
  const boardId = useId();
  const on = modules.filter((module) => moduleIds.includes(module.id));
  const empty = on.length === 0;

  return (
    <figure id={id} className="mockup builder-mockup">
      <div className="mockup__device">
        <div className="mockup__panel">
          <div className="screen screen--sistema builder-mockup__screen" data-empty={empty}>
            <div className="screen__head">
              <span className="screen__title">
                <span className="screen__port" aria-hidden="true" />
                Tu sistema
              </span>
              <span className="screen__status">{countLabel(on.length)}</span>
            </div>
            <div className="app">
              <div className="app__side">
                <p id={menuId} className="app__label group-label">
                  Módulos
                </p>
                {/* The lists stay mounted while empty so the last piece can
                    still leave with its exit animation. */}
                <ul className="app__modules builder-mockup__menu" aria-labelledby={menuId} aria-hidden={empty || undefined}>
                  <AnimatePresence initial={false} mode="popLayout">
                    {on.map((module, index) => (
                      <MenuItem key={module.id} module={module} animated={animated} active={index === 0} />
                    ))}
                  </AnimatePresence>
                </ul>
                {empty ? (
                  <div className="builder-mockup__slots" aria-hidden="true">
                    <span className="builder-mockup__slot" />
                    <span className="builder-mockup__slot" />
                    <span className="builder-mockup__slot" />
                  </div>
                ) : null}
              </div>
              <div className="app__main">
                <p id={boardId} className="app__label group-label">
                  Tablero
                </p>
                <div className="builder-mockup__board">
                  <ul className="tiles" aria-labelledby={boardId} aria-hidden={empty || undefined}>
                    <AnimatePresence initial={false} mode="popLayout">
                      {on.map((module) => (
                        <Tile key={module.id} module={module} state={boardState(problem, module.id)} animated={animated} />
                      ))}
                      {/* An open slot after the last tile: the board always
                          has room for one more module. */}
                      {empty ? null : <OpenSlot key="open-slot" animated={animated} />}
                    </AnimatePresence>
                  </ul>
                  {empty ? (
                    <motion.div
                      className="builder-empty"
                      initial={animated ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      transition={animated ? ENTER : STILL}
                    >
                      <span className="switch" aria-hidden="true" />
                      <p className="builder-empty__text">{EMPTY_STATE_TEXT}</p>
                    </motion.div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="illustrative-note">{illustrativeNote}</figcaption>
    </figure>
  );
}
