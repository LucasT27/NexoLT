'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useIsPresent, type TargetAndTransition } from 'framer-motion';
import {
  Building2,
  CalendarClock,
  ChartColumn,
  Check,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  IdCard,
  MessageCircle,
  MessageSquareWarning,
  Package,
  Plug,
  Receipt,
  StickyNote,
  Store,
  TriangleAlert,
  Users,
  Wallet,
  type LucideIcon
} from 'lucide-react';
import { getModule, type ModuleId } from '@/content/modules';
import type { ChaosItem, Problem } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { useMotionAllowed } from '@/lib/use-motion-allowed';

export type MockupMode = 'antes' | 'con-sistema';

export type SystemMockupProps = {
  problem: Problem;
  mode: MockupMode;
  onModeChange: (mode: MockupMode) => void;
};

/** Time between two events of the "Con sistema" sequence. */
export const EVENT_STEP_MS = 700;

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  stock: Package,
  ventas: Receipt,
  caja: Wallet,
  clientes: Users,
  socios: IdCard,
  turnos: CalendarClock,
  ordenes: ClipboardList,
  expensas: Building2,
  reclamos: MessageSquareWarning,
  facturacion: FileText,
  reportes: ChartColumn,
  whatsapp: MessageCircle,
  integraciones: Plug,
  tienda: Store
};

const CHAOS_KINDS: Record<ChaosItem['kind'], { label: string; Icon: LucideIcon }> = {
  message: { label: 'WhatsApp', Icon: MessageCircle },
  sheet: { label: 'Planilla', Icon: FileSpreadsheet },
  note: { label: 'Nota', Icon: StickyNote }
};

// Fictitious clock times: chats trickle in through the day, while the system
// logs its events a minute apart.
const CHAT_TIMES = ['08:52', '10:17', '12:40', '16:05', '18:31', '19:48'];
const logTime = (index: number) => `09:${String(41 + index).padStart(2, '0')}`;

/*
 * The mode swap is the section's authored moment: the system sweeps in from
 * the left (the direction things flow in the hero) over the chaos, which
 * blurs away underneath. Going back, the chaos simply fades in on top. Every
 * state names every property it touches, so an interrupted swap animates
 * back from wherever it was instead of jumping.
 */
type ViewMotion = { initial: TargetAndTransition | false; animate: TargetAndTransition; exit: TargetAndTransition };

const VIEW_MOTION: Record<MockupMode, ViewMotion> = {
  antes: {
    initial: { opacity: 0, filter: 'blur(0px)' },
    // The filter is dropped once settled so the view does not keep a layer.
    animate: { opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' }, transition: { duration: 0.18, ease: EASE_OUT } },
    exit: { opacity: 0, filter: 'blur(4px)', transition: { duration: 0.2, ease: EASE_OUT } }
  },
  'con-sistema': {
    initial: { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)' },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.3, ease: EASE_OUT } },
    exit: { opacity: 0, transition: { duration: 0.2, ease: EASE_OUT } }
  }
};

const STILL = { duration: 0 };

function viewMotion(mode: MockupMode, animated: boolean): ViewMotion {
  const { animate, exit } = VIEW_MOTION[mode];
  if (animated) return VIEW_MOTION[mode];
  // Reduced motion (and the server render): the views swap at once.
  return { initial: false, animate: { ...animate, transition: STILL }, exit: { ...exit, transition: STILL } };
}

/** True once `value` differs from the one the component mounted with. */
function useChangedSinceMount(value: string): boolean {
  const [first] = useState(value);
  const [changed, setChanged] = useState(false);
  if (!changed && value !== first) setChanged(true);
  return changed;
}

function ModeToggle({ mode, onModeChange, controls }: { mode: MockupMode; onModeChange: (mode: MockupMode) => void; controls: string }) {
  return (
    <div className="mode-toggle" role="group" aria-label="Elegí la vista" data-mode={mode}>
      <span className="mode-toggle__thumb" aria-hidden="true" />
      <button
        type="button"
        className="mode-toggle__option mode-toggle__option--antes"
        aria-pressed={mode === 'antes'}
        aria-controls={controls}
        onClick={() => onModeChange('antes')}
      >
        <span className="mode-toggle__mark" aria-hidden="true" />
        Antes
      </button>
      <button
        type="button"
        className="mode-toggle__option mode-toggle__option--sistema"
        aria-pressed={mode === 'con-sistema'}
        aria-controls={controls}
        onClick={() => onModeChange('con-sistema')}
      >
        <span className="mode-toggle__mark" aria-hidden="true" />
        Con sistema
      </button>
    </div>
  );
}

/** One screen of the mockup. While it leaves it sits under the new one and
 *  is hidden from assistive tech. */
function MockupView({ children, ...motionProps }: { children: ReactNode } & ViewMotion) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      className="mockup__view"
      aria-hidden={isPresent ? undefined : true}
      style={{ zIndex: isPresent ? 1 : 0 }}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}

/** A slice of a spreadsheet with the cell in conflict outlined. On phones
 *  only the conflicting row stays (see .sheet__spare). */
function SheetFragment({ text }: { text: string }) {
  return (
    <div className="sheet">
      <span className="sheet__head sheet__spare" aria-hidden="true" />
      <span className="sheet__head sheet__spare" aria-hidden="true">
        A
      </span>
      <span className="sheet__head" aria-hidden="true">
        12
      </span>
      <span className="sheet__cell sheet__cell--conflict">
        {text}
        <TriangleAlert size={13} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="sheet__head sheet__spare" aria-hidden="true">
        13
      </span>
      <span className="sheet__cell sheet__spare" aria-hidden="true" />
    </div>
  );
}

function ChaosFragment({ item, index }: { item: ChaosItem; index: number }) {
  const { label, Icon } = CHAOS_KINDS[item.kind];
  return (
    <div className={`fragment fragment--${item.kind}`}>
      <div className="fragment__head">
        <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
        <span>{label}</span>
        {item.kind === 'message' ? <span className="fragment__time">{CHAT_TIMES[index % CHAT_TIMES.length]}</span> : null}
      </div>
      {item.kind === 'sheet' ? <SheetFragment text={item.text} /> : <p className="fragment__text">{item.text}</p>}
    </div>
  );
}

/** "Antes": the problem's loose pieces, left where they fell. */
function ChaosScreen({ problem, animated }: { problem: Problem; animated: boolean }) {
  return (
    <div className="screen screen--antes">
      <div className="screen__head">
        <span className="screen__title">
          <TriangleAlert size={15} strokeWidth={1.75} aria-hidden="true" />
          Sin sistema
        </span>
        <span className="screen__status">{problem.chaos.length} sin resolver</span>
      </div>
      {/* Keyed by problem: a new problem lands its pieces one after another. */}
      <ul key={problem.id} className="chaos">
        {problem.chaos.map((item, index) => (
          <motion.li
            key={index}
            className="chaos__slot"
            initial={animated ? { opacity: 0, y: 10, scale: 0.97 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.24, delay: index * 0.06, ease: EASE_OUT }}
          >
            <ChaosFragment item={item} index={index} />
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/** "Con sistema": the problem's modules in the sidebar and its events
 *  landing in the activity log one by one, then the results turn solved. */
function SystemScreen({ problem, animated, fadeIn }: { problem: Problem; animated: boolean; fadeIn: boolean }) {
  const total = problem.events.length;
  const [played, setPlayed] = useState(1);
  const modulesId = useId();
  const feedId = useId();
  const resultsId = useId();

  useEffect(() => {
    if (!animated) return;
    let count = 1;
    setPlayed(count);
    if (count >= total) return;
    const timer = window.setInterval(() => {
      count += 1;
      setPlayed(count);
      if (count >= total) window.clearInterval(timer);
    }, EVENT_STEP_MS);
    return () => window.clearInterval(timer);
  }, [animated, total]);

  const shown = animated ? Math.min(played, total) : total;
  const done = shown >= total;

  return (
    <motion.div
      className="screen screen--sistema"
      data-done={done}
      initial={fadeIn ? { opacity: 0.4 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <div className="screen__head">
        <span className="screen__title">
          <span className="screen__port" aria-hidden="true" />
          Tu sistema
        </span>
        <span className="screen__status">
          {done ? <Check size={13} strokeWidth={2.25} aria-hidden="true" /> : null}
          {done ? 'Al día' : 'Actualizando'}
        </span>
      </div>
      <div className="app">
        <div className="app__side">
          <p id={modulesId} className="app__label mono-label">
            Módulos
          </p>
          <ul className="app__modules" aria-labelledby={modulesId}>
            {problem.modules.map((id, index) => {
              const Icon = MODULE_ICONS[id];
              return (
                <li key={id} className="app__module" data-active={index === 0}>
                  <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                  {getModule(id).label}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="app__main">
          <p className="app__title">{problem.solution}</p>
          <p id={feedId} className="app__label mono-label">
            Actividad
          </p>
          <ol className="feed" aria-labelledby={feedId}>
            {problem.events.map((event, index) => {
              const state = index < shown ? 'done' : 'pending';
              return (
                <li key={index} className="feed__row" data-state={state}>
                  <span className="feed__mark" aria-hidden="true">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                  {/* A pending row keeps its place but stays out of sight and out
                      of the accessibility tree until its event lands. */}
                  <span className="feed__body" style={state === 'pending' ? { visibility: 'hidden' } : undefined}>
                    <span className="feed__time">{logTime(index)}</span>
                    <span className="feed__text">{event}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <p id={resultsId} className="app__label mono-label">
            Resultado
          </p>
          <ul className="results" aria-labelledby={resultsId}>
            {problem.outputs.map((output) => (
              <li key={output} className="results__item">
                <span className="results__mark" aria-hidden="true">
                  <Check size={12} strokeWidth={2.5} />
                </span>
                {output}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

function SystemView({ problem, animated }: { problem: Problem; animated: boolean }) {
  // The sweep already introduces the first problem; a later switch inside
  // this view gets a short fade so the change still registers.
  const switched = useChangedSinceMount(problem.id);
  return <SystemScreen key={problem.id} problem={problem} animated={animated} fadeIn={animated && switched} />;
}

/**
 * Fictitious, generic mockup of the chosen problem: "Antes" shows its chaos,
 * "Con sistema" plays its events in order beside its modules. Below 768px
 * it sits in a phone frame. It always carries the illustrative note.
 */
export function SystemMockup({ problem, mode, onModeChange }: SystemMockupProps) {
  const animated = useMotionAllowed();
  const screenId = useId();

  return (
    <figure className="mockup">
      <div className="mockup__device">
        <div className="mockup__panel">
          <div className="mockup__bar">
            <ModeToggle mode={mode} onModeChange={onModeChange} controls={screenId} />
          </div>
          <div id={screenId} className="mockup__screen">
            <AnimatePresence initial={false}>
              <MockupView key={mode} {...viewMotion(mode, animated)}>
                {mode === 'antes' ? (
                  <ChaosScreen problem={problem} animated={animated} />
                ) : (
                  <SystemView problem={problem} animated={animated} />
                )}
              </MockupView>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <figcaption className="illustrative-note">{illustrativeNote}</figcaption>
    </figure>
  );
}
