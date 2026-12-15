'use client';

import { useId, type CSSProperties } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import type { Problem } from '@/content/problems';

/*
 * One coordinate box (W × H) holds the whole diagram. The SVG wires use it as
 * their viewBox and the HTML boxes are placed in percentages of the same box,
 * so wires and boxes line up at any width while the text keeps a readable
 * size. Wires are routed like circuit traces: each side forks on a bus.
 */
const W = 600;
const H = 330;
const HEAD_H = 26;
// Sized so every catalog label fits in two lines at 390px wide (three at 360px).
const NODE_W = 176;
const NODE_H = 84;
const ROWS = [76, 180, 284] as const;
const MID = ROWS[1];
const OUT_X = W - NODE_W;
const CORE = { x: 222, y: 122, w: 156, h: 116 };
const BUS_IN = (NODE_W + CORE.x) / 2;
const BUS_OUT = (CORE.x + CORE.w + OUT_X) / 2;
const RADIUS = 8;

function inPath(cy: number): string {
  if (cy === MID) return `M${NODE_W} ${MID} H${CORE.x}`;
  const dir = cy < MID ? 1 : -1;
  return [
    `M${NODE_W} ${cy}`,
    `H${BUS_IN - RADIUS}`,
    `Q${BUS_IN} ${cy} ${BUS_IN} ${cy + dir * RADIUS}`,
    `V${MID - dir * RADIUS}`,
    `Q${BUS_IN} ${MID} ${BUS_IN + RADIUS} ${MID}`,
    `H${CORE.x}`
  ].join(' ');
}

function outPath(cy: number): string {
  const start = CORE.x + CORE.w;
  if (cy === MID) return `M${start} ${MID} H${OUT_X}`;
  const dir = cy < MID ? -1 : 1;
  return [
    `M${start} ${MID}`,
    `H${BUS_OUT - RADIUS}`,
    `Q${BUS_OUT} ${MID} ${BUS_OUT} ${MID + dir * RADIUS}`,
    `V${cy - dir * RADIUS}`,
    `Q${BUS_OUT} ${cy} ${BUS_OUT + RADIUS} ${cy}`,
    `H${OUT_X}`
  ].join(' ');
}

// Corner brackets framing the core, like a focus mark on an instrument.
const BRACKETS = (() => {
  const g = 8;
  const t = 14;
  const [x0, y0, x1, y1] = [CORE.x - g, CORE.y - g, CORE.x + CORE.w + g, CORE.y + CORE.h + g];
  return `M${x0} ${y0 + t} V${y0} H${x0 + t} M${x1 - t} ${y0} H${x1} V${y0 + t} M${x1} ${y1 - t} V${y1} H${x1 - t} M${x0 + t} ${y1} H${x0} V${y1 - t}`;
})();

/*
 * One cycle tells the story: the three problems travel in and reach the core
 * together, the core registers them, then three results leave at once and
 * land on the right, then a short rest. Times in seconds within the cycle.
 */
const CYCLE = 4.8;
const FADE = 0.12;
const IN_ARRIVAL = 1.8;
const OUT_START = 2.1;
const SPEED = 88; // viewBox units per second, the same on every wire
const GAP = CORE.x - NODE_W; // straight wire; both sides are symmetric
const CORNER = RADIUS * 1.623; // arc length of one rounded corner (the quadratic curve above)
const FORKED = GAP - 2 * RADIUS + (ROWS[1] - ROWS[0] - 2 * RADIUS) + 2 * CORNER;
const SHORT_TRAVEL = GAP / SPEED;
const LONG_TRAVEL = FORKED / SPEED;

const key = (seconds: number) => (seconds / CYCLE).toFixed(4);

function packetTiming(start: number, end: number) {
  return {
    keyTimes: `0;${key(start)};${key(end)};1`,
    opacityTimes: `0;${key(start)};${key(start + FADE)};${key(end - FADE)};${key(end)};1`
  };
}

const IN_TIMING = ROWS.map((cy) =>
  cy === MID ? packetTiming(IN_ARRIVAL - SHORT_TRAVEL, IN_ARRIVAL) : packetTiming(IN_ARRIVAL - LONG_TRAVEL, IN_ARRIVAL)
);
const OUT_TIMING = ROWS.map((cy) =>
  cy === MID ? packetTiming(OUT_START, OUT_START + SHORT_TRAVEL) : packetTiming(OUT_START, OUT_START + LONG_TRAVEL)
);
const CORE_FLASH_TIMES = `0;${key(IN_ARRIVAL)};${key(IN_ARRIVAL + 0.1)};${key(IN_ARRIVAL + 0.6)};1`;

const pct = (value: number, total: number) => `${((value / total) * 100).toFixed(3)}%`;

function box(x: number, y: number, w: number, h: number): CSSProperties {
  return { left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) };
}

function Packet({ path, timing, side }: { path: string; timing: ReturnType<typeof packetTiming>; side: 'in' | 'out' }) {
  return (
    <rect className={`flow__packet flow__packet--${side}`} x={-7} y={-2} width={14} height={4} rx={2} opacity={0}>
      <animateMotion
        path={path}
        rotate="auto"
        dur={`${CYCLE}s`}
        repeatCount="indefinite"
        calcMode="linear"
        keyPoints="0;0;1;1"
        keyTimes={timing.keyTimes}
      />
      <animate
        attributeName="opacity"
        values="0;0;1;1;0;0"
        keyTimes={timing.opacityTimes}
        dur={`${CYCLE}s`}
        repeatCount="indefinite"
      />
    </rect>
  );
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function FadingText({ text }: { text: string }) {
  const isPresent = useIsPresent();
  return (
    <motion.span
      className="flow__text"
      aria-hidden={isPresent ? undefined : true}
      initial={{ opacity: 0, filter: 'blur(3px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(3px)' }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
    >
      {text}
    </motion.span>
  );
}

/** Node text. When animated, a new problem crossfades in over the old one in
 *  the same box; otherwise the text swaps at once. */
function NodeText({ text, animated }: { text: string; animated: boolean }) {
  if (!animated) return <span className="flow__text">{text}</span>;
  return (
    <AnimatePresence initial={false}>
      <FadingText key={text} text={text} />
    </AnimatePresence>
  );
}

export type FlowDiagram2DProps = { problem: Problem; animated: boolean };

export function FlowDiagram2D({ problem, animated }: FlowDiagram2DProps) {
  const id = useId();
  const inHeadId = `${id}-entra`;
  const outHeadId = `${id}-sale`;

  return (
    <div className="flow" role="group" aria-label="Lo que entra, tu sistema a medida y lo que sale">
      <svg className="flow__wires" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        {ROWS.map((cy) => (
          <path key={`in-${cy}`} className="flow__wire flow__wire--in" d={inPath(cy)} />
        ))}
        {ROWS.map((cy) => (
          <path key={`out-${cy}`} className="flow__wire flow__wire--out" d={outPath(cy)} />
        ))}
        <path className="flow__brackets" d={BRACKETS}>
          {animated ? (
            <animate
              attributeName="opacity"
              values="0.55;0.55;1;0.55;0.55"
              keyTimes={CORE_FLASH_TIMES}
              dur={`${CYCLE}s`}
              repeatCount="indefinite"
            />
          ) : null}
        </path>
        {animated ? (
          <g className="flow__packets">
            {ROWS.map((cy, i) => (
              <Packet key={`in-${cy}`} side="in" path={inPath(cy)} timing={IN_TIMING[i]} />
            ))}
            {ROWS.map((cy, i) => (
              <Packet key={`out-${cy}`} side="out" path={outPath(cy)} timing={OUT_TIMING[i]} />
            ))}
          </g>
        ) : null}
      </svg>

      <span id={inHeadId} className="flow__head flow__head--in mono-label" style={box(0, 0, NODE_W, HEAD_H)}>
        Entra
      </span>
      <ul className="flow__list" aria-labelledby={inHeadId}>
        {problem.inputs.map((label, i) => (
          <li key={i} className="flow__node flow__node--in" style={box(0, ROWS[i] - NODE_H / 2, NODE_W, NODE_H)}>
            <NodeText text={label} animated={animated} />
          </li>
        ))}
      </ul>

      <p className="flow__core" style={box(CORE.x, CORE.y, CORE.w, CORE.h)}>
        Tu sistema a medida
      </p>

      <span id={outHeadId} className="flow__head flow__head--out mono-label" style={box(OUT_X, 0, NODE_W, HEAD_H)}>
        Sale
      </span>
      <ul className="flow__list" aria-labelledby={outHeadId}>
        {problem.outputs.map((label, i) => (
          <li key={i} className="flow__node flow__node--out" style={box(OUT_X, ROWS[i] - NODE_H / 2, NODE_W, NODE_H)}>
            <NodeText text={label} animated={animated} />
          </li>
        ))}
      </ul>
    </div>
  );
}
