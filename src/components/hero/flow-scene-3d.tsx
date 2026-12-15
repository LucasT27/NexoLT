'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ElementRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, type RootState } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Problem } from '@/content/problems';
import { isSustainedDrop } from '@/lib/capability';
import type { FlowSceneProps } from './hero-visual';

/*
 * The hero diagram in 3D: the same story as FlowDiagram2D (three problems
 * enter, the system takes them in, three results leave), standing over a
 * technical floor that recedes into the distance. Depth carries meaning:
 * the inputs hang at odd depths and angles (the mess), the outputs line up
 * in one flat plane (the order). Loaded only on capable devices, after the
 * page is idle (see hero-visual.tsx and lib/capability.ts).
 */

/* Site tokens (globals.css). */
const BG = '#060a13';
const ACCENT = '#38bdf8';
const PROBLEM = '#e0716b';
const PROBLEM_INK = '#f4c3be';
const SOLVED = '#34d399';
const SOLVED_INK = '#a7f0cf';

/** sRGB mix, like CSS color-mix(in srgb, ...), so fills match the 2D boxes. */
function mixHex(from: string, to: string, amount: number): string {
  const a = Number.parseInt(from.slice(1), 16);
  const b = Number.parseInt(to.slice(1), 16);
  return `#${[16, 8, 0]
    .map((shift) => {
      const start = (a >> shift) & 255;
      const end = (b >> shift) & 255;
      return Math.round(start + (end - start) * amount)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

const IN_FILL = mixHex(BG, PROBLEM, 0.09);
const OUT_FILL = mixHex(BG, SOLVED, 0.08);
const CORE_FILL = mixHex(BG, ACCENT, 0.11);

/*
 * Layout in world units: 1 unit = 50 px of the 2D design box (600 × 330),
 * centered on the origin, so at rest the scene sits where the 2D diagram was.
 */
const NODE_W = 3.52;
const NODE_H = 1.68;
const NODE_D = 0.08;
const ROWS = [1.78, -0.3, -2.38] as const;
const MID_Y = ROWS[1];
const COLUMN_X = 4.24;
const CORE_W = 3.12;
const CORE_H = 2.32;
const CORE_D = 0.5;
const HEAD_Y = 3.04;
const PORT_SPREAD = 0.55;
const HANDLE = 0.5;
const FLOOR_Y = -3.7;

/** Where each input hangs: off the plane and askew. */
const DISORDER = [
  { z: -0.55, ry: 0.2, rz: 0.035 },
  { z: 0.3, ry: -0.14, rz: -0.03 },
  { z: -0.2, ry: 0.24, rz: 0.02 }
] as const;

/* One cycle, as in the 2D diagram: the problems reach the core together,
   the core registers them, the results leave at once. Seconds. */
const CYCLE = 4.8;
const FADE = 0.12;
const IN_ARRIVAL = 1.8;
const OUT_START = 2.1;
const SPEED = 1.76; // world units per second (88 design px per second)

type NodeSpec = {
  side: 'in' | 'out';
  row: number;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  wire: THREE.CubicBezierCurve3;
  wirePoints: THREE.Vector3[];
  start: number;
  end: number;
};

const NODES: NodeSpec[] = (() => {
  const specs: NodeSpec[] = [];
  const left = new THREE.Vector3(-HANDLE, 0, 0);
  const right = new THREE.Vector3(HANDLE, 0, 0);

  ROWS.forEach((y, row) => {
    const { z, ry, rz } = DISORDER[row];
    const position = new THREE.Vector3(-COLUMN_X, y, z);
    const rotation = new THREE.Euler(0, ry, rz);
    const facing = new THREE.Vector3(1, 0, 0).applyEuler(rotation);
    const port = position.clone().addScaledVector(facing, NODE_W / 2);
    const coreIn = new THREE.Vector3(-CORE_W / 2, MID_Y + PORT_SPREAD * (1 - row), 0);
    const wire = new THREE.CubicBezierCurve3(port, port.clone().addScaledVector(facing, HANDLE), coreIn.clone().add(left), coreIn);
    const travel = wire.getLength() / SPEED;
    specs.push({ side: 'in', row, position, rotation, wire, wirePoints: wire.getPoints(40), start: IN_ARRIVAL - travel, end: IN_ARRIVAL });
  });

  ROWS.forEach((y, row) => {
    const position = new THREE.Vector3(COLUMN_X, y, 0);
    const port = new THREE.Vector3(COLUMN_X - NODE_W / 2, y, 0);
    const coreOut = new THREE.Vector3(CORE_W / 2, MID_Y + PORT_SPREAD * (1 - row), 0);
    const wire = new THREE.CubicBezierCurve3(coreOut, coreOut.clone().add(right), port.clone().add(left), port);
    const travel = wire.getLength() / SPEED;
    specs.push({ side: 'out', row, position, rotation: new THREE.Euler(), wire, wirePoints: wire.getPoints(40), start: OUT_START, end: OUT_START + travel });
  });

  return specs;
})();

const CORE_ANCHOR = new THREE.Vector3(0, MID_Y, 0);
/** "Entra" and "Sale" sit over the left edge of their column, as in 2D. */
const HEAD_ANCHORS = [new THREE.Vector3(-COLUMN_X - NODE_W / 2, HEAD_Y, 0), new THREE.Vector3(COLUMN_X - NODE_W / 2, HEAD_Y, 0)];

function frame(width: number, height: number, z: number): [number, number, number][] {
  const [x, y] = [width / 2, height / 2];
  return [
    [-x, -y, z],
    [x, -y, z],
    [x, y, z],
    [-x, y, z],
    [-x, -y, z]
  ];
}

const NODE_FRAME = frame(NODE_W, NODE_H, NODE_D / 2 + 0.002);
const CORE_FRAME = frame(CORE_W, CORE_H, CORE_D / 2 + 0.002);

/** Corner brackets framing the core, like the focus mark in the 2D diagram. */
const CORE_BRACKETS: [number, number, number][] = (() => {
  const gap = 0.16;
  const arm = 0.28;
  const z = CORE_D / 2 + 0.01;
  const [x1, y1] = [CORE_W / 2 + gap, CORE_H / 2 + gap];
  const points: [number, number, number][] = [];
  for (const [sx, sy] of [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1]
  ] as const) {
    const corner: [number, number, number] = [sx * x1, sy * y1, z];
    points.push(corner, [sx * (x1 - arm), sy * y1, z], corner, [sx * x1, sy * (y1 - arm), z]);
  }
  return points;
})();

/* Camera: framed a little wider than the diagram so the parallax never
   crops it, looking slightly down so the floor recedes behind the nodes. */
const FOV = 30;
const FRAME_WIDTH = 13.6;
const ASPECT = 600 / 330;
const DISTANCE = FRAME_WIDTH / ASPECT / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const BASE_PITCH = 0.12;
const YAW_MAX = 0.2;
const PITCH_RANGE = 0.06;

function cameraPosition(yaw: number, pitch: number): [number, number, number] {
  return [
    DISTANCE * Math.sin(yaw) * Math.cos(pitch),
    DISTANCE * Math.sin(pitch),
    DISTANCE * Math.cos(yaw) * Math.cos(pitch)
  ];
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeOutCubic = (value: number) => 1 - (1 - value) ** 3;

/* ------------------------------------------------------------------ */
/* Labels: plain DOM over the canvas (crisp text, correct accents),    */
/* moved each frame to where their anchor projects, on whole pixels.  */
/* ------------------------------------------------------------------ */

type LabelSlot = { element: HTMLElement | null; transform: string; opacity: string };
type LabelSlots = { nodes: LabelSlot[]; core: LabelSlot; heads: LabelSlot[] };

const emptySlot = (): LabelSlot => ({ element: null, transform: '', opacity: '' });

const projected = new THREE.Vector3();

function placeLabel(slot: LabelSlot, anchor: THREE.Vector3, camera: THREE.Camera, size: { width: number; height: number }, centered: boolean) {
  if (!slot.element) return;
  projected.copy(anchor).project(camera);
  const x = Math.round(((projected.x + 1) * size.width) / 2);
  const y = Math.round(((1 - projected.y) * size.height) / 2);
  const transform = `translate3d(${x}px, ${y}px, 0) translate(${centered ? '-50%' : '0'}, -50%)`;
  if (transform !== slot.transform) {
    slot.transform = transform;
    slot.element.style.transform = transform;
  }
}

function fadeLabel(slot: LabelSlot, presence: number) {
  const opacity = presence.toFixed(3);
  if (slot.element && opacity !== slot.opacity) {
    slot.opacity = opacity;
    slot.element.style.opacity = opacity;
  }
}

/* ------------------------------------------------------------------ */
/* Floor: a grid in the accent color over a fill in the page color.    */
/* It fades with distance and toward the canvas edges, so it melts    */
/* into the page's own grid instead of ending at a hard box edge.     */
/* ------------------------------------------------------------------ */

const FLOOR_VERTEX = /* glsl */ `
  varying vec3 vWorld;
  varying vec4 vClip;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vClip = projectionMatrix * viewMatrix * world;
    gl_Position = vClip;
  }
`;

const FLOOR_FRAGMENT = /* glsl */ `
  uniform vec3 uLine;
  uniform vec3 uFill;
  uniform float uNear;
  uniform float uFar;
  varying vec3 vWorld;
  varying vec4 vClip;

  void main() {
    vec2 coord = vWorld.xz;
    vec2 pixel = fwidth(coord);
    vec2 cell = abs(fract(coord - 0.5) - 0.5) / pixel;
    // Lines packed closer than a few pixels read as noise: let them go.
    float density = 1.0 - smoothstep(0.12, 0.4, max(pixel.x, pixel.y));
    float line = (1.0 - min(min(cell.x, cell.y), 1.0)) * density;

    float fade = 1.0 - smoothstep(uNear, uFar, distance(cameraPosition, vWorld));
    vec2 screen = vClip.xy / vClip.w * 0.5 + 0.5;
    float edges = smoothstep(0.0, 0.14, screen.x) * smoothstep(0.0, 0.14, 1.0 - screen.x) * smoothstep(0.0, 0.2, screen.y);

    // Faint, like the page's own grid: a drafting surface, not a light show.
    vec3 color = mix(uFill, uLine, line * 0.22);
    float alpha = mix(0.8, 1.0, line) * fade * edges;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

const GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLOW_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float falloff = 1.0 - clamp(distance(vUv, vec2(0.5)) * 2.0, 0.0, 1.0);
    gl_FragColor = vec4(uColor, falloff * falloff * uStrength);
    #include <colorspace_fragment>
  }
`;

function Floor() {
  // r3f disposes the material with the mesh.
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_VERTEX,
        fragmentShader: FLOOR_FRAGMENT,
        uniforms: {
          uLine: { value: new THREE.Color(ACCENT) },
          uFill: { value: new THREE.Color(BG) },
          uNear: { value: DISTANCE + 2 },
          uFar: { value: DISTANCE + 34 }
        },
        transparent: true,
        depthWrite: false
      }),
    []
  );

  return (
    <mesh material={material} rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, -26]} renderOrder={-2}>
      <planeGeometry args={[90, 70]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Diagram                                                             */
/* ------------------------------------------------------------------ */

type LineObject = ElementRef<typeof Line>;

type NodeParts = {
  group: THREE.Group | null;
  fill: THREE.MeshBasicMaterial | null;
  outline: LineObject | null;
  port: THREE.MeshBasicMaterial | null;
  wire: LineObject | null;
  pulse: THREE.Mesh | null;
  pulseMaterial: THREE.MeshBasicMaterial | null;
  presence: number;
};

// Brighter than the 2D strokes: thin lines over a dark floor need it.
const WIRE_OPACITY = { in: 0.85, out: 0.75 } as const;
const OUTLINE_OPACITY = 0.6;
const SLIDE = 0.45;

/* Changing the problem: the nodes fold away, the labels swap, the new
   nodes come in, inputs first, then the results. Milliseconds. */
const OUT_MS = 200;
const IN_MS = 420;
const outDelay = (index: number) => (index % 3) * 30;
const inDelay = (index: number) => (index < 3 ? index * 60 : 160 + (index - 3) * 60);

type Phase = 'idle' | 'out' | 'in';

function setLineOpacity(line: LineObject | null, opacity: number) {
  if (line) (line.material as THREE.Material).opacity = opacity;
}

/** 0 → 1 → 0 when the problems reach the core. */
function coreFlash(t: number): number {
  if (t < IN_ARRIVAL || t > IN_ARRIVAL + 0.6) return 0;
  if (t < IN_ARRIVAL + 0.1) return (t - IN_ARRIVAL) / 0.1;
  return 1 - (t - IN_ARRIVAL - 0.1) / 0.5;
}

const tangent = new THREE.Vector3();
const lookTarget = new THREE.Vector3();
const anchor = new THREE.Vector3();

type DiagramProps = {
  problem: Problem;
  labels: MutableRefObject<LabelSlots>;
  /** Called when the old nodes are gone and the labels may change text. */
  onSwap: (problem: Problem) => void;
};

function Diagram({ problem, labels, onSwap }: DiagramProps) {
  const shownRef = useRef(problem);
  const pendingRef = useRef(problem);
  const transition = useRef<{ phase: Phase; start: number; progress: number[] }>({
    phase: 'idle',
    start: 0,
    progress: NODES.map(() => 1)
  });
  const parts = useRef<NodeParts[]>(
    NODES.map(() => ({ group: null, fill: null, outline: null, port: null, wire: null, pulse: null, pulseMaterial: null, presence: -1 }))
  );
  const brackets = useRef<LineObject | null>(null);

  useEffect(() => {
    pendingRef.current = problem;
    const state = transition.current;
    if (problem.id !== shownRef.current.id) {
      if (state.phase !== 'out') {
        state.phase = 'out';
        state.start = performance.now();
      }
    } else if (state.phase === 'out') {
      // Back to the problem on screen before it left: bring it straight back.
      state.phase = 'in';
      state.start = performance.now();
    }
  }, [problem]);

  // r3f disposes the material with the mesh.
  const glow = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GLOW_VERTEX,
        fragmentShader: GLOW_FRAGMENT,
        uniforms: { uColor: { value: new THREE.Color(ACCENT) }, uStrength: { value: 0.1 } },
        transparent: true,
        depthWrite: false
      }),
    []
  );

  useFrame(({ clock, camera, size }) => {
    const now = performance.now();
    const state = transition.current;

    if (state.phase !== 'idle') {
      const elapsed = now - state.start;
      let settled = true;
      state.progress.forEach((value, index) => {
        if (state.phase === 'out') {
          const next = Math.min(value, 1 - clamp01((elapsed - outDelay(index)) / OUT_MS));
          state.progress[index] = next;
          if (next > 0) settled = false;
        } else {
          const next = Math.max(value, clamp01((elapsed - inDelay(index)) / IN_MS));
          state.progress[index] = next;
          if (next < 1) settled = false;
        }
      });
      if (settled && state.phase === 'out') {
        shownRef.current = pendingRef.current;
        onSwap(pendingRef.current);
        state.phase = 'in';
        state.start = now;
      } else if (settled) {
        state.phase = 'idle';
      }
    }

    camera.updateMatrixWorld();
    const t = clock.elapsedTime % CYCLE;

    NODES.forEach((spec, index) => {
      const p = parts.current[index];
      const presence = easeOutCubic(state.progress[index]);
      const offset = (spec.side === 'in' ? -1 : 1) * SLIDE * (1 - presence);

      if (p.presence !== presence) {
        p.presence = presence;
        if (p.group) {
          p.group.position.x = spec.position.x + offset;
          p.group.scale.setScalar(0.9 + 0.1 * presence);
        }
        if (p.fill) p.fill.opacity = presence;
        if (p.port) p.port.opacity = presence;
        setLineOpacity(p.outline, OUTLINE_OPACITY * presence);
        setLineOpacity(p.wire, WIRE_OPACITY[spec.side] * presence);
        fadeLabel(labels.current.nodes[index], presence);
      }
      anchor.copy(spec.position).setX(spec.position.x + offset);
      placeLabel(labels.current.nodes[index], anchor, camera, size, true);

      if (p.pulse && p.pulseMaterial) {
        p.pulse.visible = presence > 0 && t >= spec.start && t <= spec.end;
        if (p.pulse.visible) {
          const u = clamp01((t - spec.start) / (spec.end - spec.start));
          spec.wire.getPointAt(u, p.pulse.position);
          spec.wire.getTangentAt(u, tangent);
          p.pulse.lookAt(lookTarget.copy(p.pulse.position).add(tangent));
          p.pulseMaterial.opacity = Math.min(1, (t - spec.start) / FADE, (spec.end - t) / FADE) * presence;
        }
      }
    });

    placeLabel(labels.current.core, CORE_ANCHOR, camera, size, true);
    labels.current.heads.forEach((slot, index) => placeLabel(slot, HEAD_ANCHORS[index], camera, size, false));

    const flash = coreFlash(t);
    setLineOpacity(brackets.current, 0.55 + 0.45 * flash);
    glow.uniforms.uStrength.value = 0.1 + 0.18 * flash;
  });

  return (
    <>
      {NODES.map((spec, index) => {
        const p = parts.current[index];
        const incoming = spec.side === 'in';
        return (
          <group key={`${spec.side}-${spec.row}`}>
            <group
              ref={(group) => {
                p.group = group;
              }}
              position={spec.position}
              rotation={spec.rotation}
            >
              <mesh>
                <boxGeometry args={[NODE_W, NODE_H, NODE_D]} />
                <meshBasicMaterial
                  ref={(material) => {
                    p.fill = material;
                  }}
                  color={incoming ? IN_FILL : OUT_FILL}
                  transparent
                  polygonOffset
                  polygonOffsetFactor={1}
                  polygonOffsetUnits={1}
                />
              </mesh>
              <Line
                ref={(line) => {
                  p.outline = line;
                }}
                points={NODE_FRAME}
                color={incoming ? PROBLEM : SOLVED}
                lineWidth={1}
                transparent
                opacity={OUTLINE_OPACITY}
              />
              <mesh position={[incoming ? NODE_W / 2 : -NODE_W / 2, 0, 0]}>
                <boxGeometry args={[0.12, 0.12, 0.12]} />
                <meshBasicMaterial
                  ref={(material) => {
                    p.port = material;
                  }}
                  color={incoming ? PROBLEM : SOLVED}
                  transparent
                />
              </mesh>
            </group>

            <Line
              ref={(line) => {
                p.wire = line;
              }}
              points={spec.wirePoints}
              color={incoming ? PROBLEM : SOLVED}
              lineWidth={1.25}
              transparent
              opacity={WIRE_OPACITY[spec.side]}
              dashed={incoming}
              dashSize={0.1}
              gapSize={0.08}
            />
            <mesh
              ref={(mesh) => {
                p.pulse = mesh;
              }}
              visible={false}
            >
              <boxGeometry args={[0.07, 0.07, 0.3]} />
              <meshBasicMaterial
                ref={(material) => {
                  p.pulseMaterial = material;
                }}
                color={incoming ? PROBLEM_INK : SOLVED_INK}
                transparent
              />
            </mesh>
          </group>
        );
      })}

      <group position={CORE_ANCHOR}>
        <mesh>
          <boxGeometry args={[CORE_W, CORE_H, CORE_D]} />
          <meshBasicMaterial color={CORE_FILL} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <Line points={CORE_FRAME} color={ACCENT} lineWidth={1.25} />
        <Line ref={brackets} points={CORE_BRACKETS} segments color={ACCENT} lineWidth={1.5} transparent opacity={0.55} />
        {ROWS.map((_, row) =>
          [-1, 1].map((side) => (
            <mesh key={`${row}-${side}`} position={[(side * CORE_W) / 2, PORT_SPREAD * (1 - row), 0]}>
              <boxGeometry args={[0.12, 0.12, 0.12]} />
              <meshBasicMaterial color={ACCENT} />
            </mesh>
          ))
        )}
      </group>

      {/* The core lights the floor under it, brighter when the problems arrive. */}
      <mesh material={glow} rotation-x={-Math.PI / 2} position={[0, FLOOR_Y + 0.01, -3.2]} renderOrder={-1}>
        <planeGeometry args={[8, 5]} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Camera parallax: fine pointers only, eased toward the pointer.      */
/* ------------------------------------------------------------------ */

type PointerTarget = { x: number; y: number };

function usePointerTarget(): MutableRefObject<PointerTarget> {
  const target = useRef<PointerTarget>({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window.matchMedia !== 'function' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      target.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      target.current.x = 0;
      target.current.y = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return target;
}

function CameraRig({ pointer }: { pointer: MutableRefObject<PointerTarget> }) {
  const angles = useRef({ yaw: 0, pitch: BASE_PITCH });

  useFrame(({ camera }, delta) => {
    const a = angles.current;
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 3.5);
    a.yaw += (pointer.current.x * YAW_MAX - a.yaw) * ease;
    a.pitch += (BASE_PITCH - pointer.current.y * PITCH_RANGE - a.pitch) * ease;
    camera.position.set(...cameraPosition(a.yaw, a.pitch));
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Health: ready after the first drawn frame; fallback on a sustained  */
/* frame drop in the first seconds of rendering.                       */
/* ------------------------------------------------------------------ */

const WATCH_MS = 4000;

function FrameWatch({ active, onReady, onDrop }: { active: boolean; onReady: () => void; onDrop: () => void }) {
  const watch = useRef({ frames: 0, last: -1, samples: [] as number[], measured: 0, done: false });

  useEffect(() => {
    // A pause is not a slow frame: start timing afresh when frames resume.
    if (!active) watch.current.last = -1;
  }, [active]);

  useFrame(() => {
    const w = watch.current;
    w.frames += 1;
    // Frame 2 runs once frame 1 is on screen.
    if (w.frames === 2) onReady();
    if (w.done) return;

    const now = performance.now();
    if (w.last < 0) {
      w.last = now;
      return;
    }
    const frameTime = now - w.last;
    w.last = now;
    w.samples.push(frameTime);
    w.measured += frameTime;
    if (isSustainedDrop(w.samples)) {
      w.done = true;
      onDrop();
    } else if (w.measured >= WATCH_MS) {
      w.done = true;
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

/** Renders only while the scene is on screen and the tab is visible. */
function useOnScreen(target: MutableRefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const element = target.current;
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | undefined;
    if (element && typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
      observer.observe(element);
    }
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, [target]);

  return inView && pageVisible;
}

const INITIAL_CAMERA = cameraPosition(0, BASE_PITCH);

export default function FlowScene3D({ problem, onReady, onFallback }: FlowSceneProps) {
  const root = useRef<HTMLDivElement | null>(null);
  const active = useOnScreen(root);
  const pointer = usePointerTarget();

  // Label text follows the nodes' swap, not the prop, so it changes while
  // the old nodes are out of sight.
  const [shown, setShown] = useState(problem);
  const labels = useRef<LabelSlots>({ nodes: NODES.map(emptySlot), core: emptySlot(), heads: [emptySlot(), emptySlot()] });

  // The latest callbacks, for listeners attached once.
  const callbacks = useRef({ onReady, onFallback });
  callbacks.current = { onReady, onFallback };
  const ready = useCallback(() => callbacks.current.onReady(), []);
  const fallback = useCallback(() => callbacks.current.onFallback(), []);

  // The GPU took the context away (driver reset, too many contexts): go 2D.
  // A layout cleanup runs before the canvas releases its own context on
  // unmount, so that deliberate loss is not mistaken for a failure.
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const handleCreated = useCallback(({ gl }: RootState) => setCanvas(gl.domElement), []);
  useLayoutEffect(() => {
    if (!canvas) return;
    canvas.addEventListener('webglcontextlost', fallback);
    return () => canvas.removeEventListener('webglcontextlost', fallback);
  }, [canvas, fallback]);

  const slot = (target: LabelSlot) => (element: HTMLElement | null) => {
    target.element = element;
    target.transform = '';
    target.opacity = '';
  };

  return (
    <div ref={root} className="flow-scene">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 1.75]}
        flat
        // Explicit on purpose: r3f's own default is 'high-performance', so
        // leaving the key out would still wake a discrete GPU on laptops.
        gl={{ antialias: true, powerPreference: 'default' }}
        camera={{ fov: FOV, near: 0.5, far: 120, position: INITIAL_CAMERA }}
        resize={{ scroll: false }}
        onCreated={handleCreated}
      >
        <CameraRig pointer={pointer} />
        <Floor />
        <Diagram problem={problem} labels={labels} onSwap={setShown} />
        <FrameWatch active={active} onReady={ready} onDrop={fallback} />
      </Canvas>

      <div className="flow-scene__labels">
        {NODES.map((spec, index) => (
          <p key={`${spec.side}-${spec.row}`} ref={slot(labels.current.nodes[index])} className={`flow-scene__label flow-scene__label--${spec.side}`}>
            {spec.side === 'in' ? shown.inputs[spec.row] : shown.outputs[spec.row]}
          </p>
        ))}
        <p ref={slot(labels.current.core)} className="flow-scene__label flow-scene__core">
          Tu sistema a medida
        </p>
        <span ref={slot(labels.current.heads[0])} className="flow-scene__label flow-scene__head flow-scene__head--in mono-label">
          Entra
        </span>
        <span ref={slot(labels.current.heads[1])} className="flow-scene__label flow-scene__head flow-scene__head--out mono-label">
          Sale
        </span>
      </div>
    </div>
  );
}
