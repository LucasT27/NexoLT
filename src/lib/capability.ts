/**
 * Decides whether the hero may load its 3D scene. The owner's rule: speed
 * wins over 3D on common phones, so 3D is opt-in for devices that clearly
 * can afford it, and any doubt keeps the 2D diagram.
 */

export type CapabilityEnv = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  /** GB, from navigator.deviceMemory (Chromium only, capped at 8). */
  deviceMemory?: number;
  /** Logical cores, from navigator.hardwareConcurrency. */
  cores?: number;
  viewportWidth: number;
  coarsePointer: boolean;
};

const DESKTOP_MIN_WIDTH = 1024;
const DESKTOP_MIN_MEMORY = 4;
const HANDHELD_MIN_MEMORY = 8;
const HANDHELD_MIN_CORES = 8;

export function shouldUse3D(env: CapabilityEnv): boolean {
  if (env.reducedMotion || env.saveData || !env.webgl) return false;

  const desktop = env.viewportWidth >= DESKTOP_MIN_WIDTH && !env.coarsePointer;
  // Safari and Firefox hide deviceMemory; a desktop is trusted unless it reports little.
  if (desktop) return env.deviceMemory === undefined || env.deviceMemory >= DESKTOP_MIN_MEMORY;

  // Phones and tablets must prove they are capable: unknown means no.
  return (env.deviceMemory ?? 0) >= HANDHELD_MIN_MEMORY && (env.cores ?? 0) >= HANDHELD_MIN_CORES;
}

type NavigatorSignals = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

function matches(query: string): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

function positive(value: unknown): number | undefined {
  return typeof value === 'number' && value > 0 ? value : undefined;
}

/**
 * True when a hardware-accelerated WebGL2 context can be created. three.js
 * needs WebGL2, and failIfMajorPerformanceCaveat refuses software rendering,
 * which would drop frames anyway. The throwaway context is released at once.
 */
function probeWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads the device signals. Browser only: call it after mount, never during
 * render. Creating the WebGL probe is the one costly step, so it only runs
 * when the other signals already allow 3D; otherwise `webgl` reports false,
 * which cannot change the verdict.
 */
export function readCapabilityEnv(): CapabilityEnv {
  const nav = navigator as NavigatorSignals;
  const env: CapabilityEnv = {
    reducedMotion: matches('(prefers-reduced-motion: reduce)'),
    saveData: nav.connection?.saveData === true || matches('(prefers-reduced-data: reduce)'),
    webgl: false,
    deviceMemory: positive(nav.deviceMemory),
    cores: positive(nav.hardwareConcurrency),
    viewportWidth: window.innerWidth,
    coarsePointer: matches('(pointer: coarse)')
  };
  if (shouldUse3D({ ...env, webgl: true })) env.webgl = probeWebGL2();
  return env;
}

/**
 * True when the frames covering the last `windowMs` average below `minFps`.
 * Without enough frames to cover the window it cannot tell, so it says no.
 */
export function isSustainedDrop(
  frameTimesMs: number[],
  { minFps = 30, windowMs = 2000 }: { minFps?: number; windowMs?: number } = {}
): boolean {
  let total = 0;
  for (let i = frameTimesMs.length - 1; i >= 0; i -= 1) {
    total += frameTimesMs[i];
    if (total >= windowMs) {
      const frames = frameTimesMs.length - i;
      return (frames * 1000) / total < minFps;
    }
  }
  return false;
}
