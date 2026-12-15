/**
 * Decides whether the hero may load its 3D scene. The owner's rule: speed
 * wins over 3D on phones, so 3D is for desktops only (a wide screen with a
 * mouse or trackpad), and any doubt keeps the 2D diagram. Phones and
 * tablets never get it, however capable.
 */

export type CapabilityEnv = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  /** GB, from navigator.deviceMemory (Chromium only). */
  deviceMemory?: number;
  /** Logical cores, from navigator.hardwareConcurrency. Read for the
   *  record; the desktop rule does not need it. */
  cores?: number;
  viewportWidth: number;
  coarsePointer: boolean;
};

const DESKTOP_MIN_WIDTH = 1024;
const DESKTOP_MIN_MEMORY = 4;

export function shouldUse3D(env: CapabilityEnv): boolean {
  if (env.reducedMotion || env.saveData || !env.webgl) return false;
  if (env.viewportWidth < DESKTOP_MIN_WIDTH || env.coarsePointer) return false;
  // Safari and Firefox hide deviceMemory; a desktop is trusted unless it reports little.
  return env.deviceMemory === undefined || env.deviceMemory >= DESKTOP_MIN_MEMORY;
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

export type FrameMonitor = {
  /** Records a frame drawn at `now` (ms). True once: on the frame that
   *  confirms a sustained drop. */
  frame(now: number): boolean;
  /** Rendering paused (off screen, hidden tab): the gap is not a slow frame. */
  pause(): void;
};

/**
 * Watches the first seconds of rendering for a sustained frame drop, judged
 * on every frame by isSustainedDrop. The first `skipFrames` frames are not
 * timed: the first one waits on shader compilation and GPU uploads, which
 * can take over a second on a weak integrated GPU and would otherwise sink
 * the first window's average. After `watchMs` of timed frames it stops.
 */
export function createFrameMonitor({
  skipFrames = 2,
  watchMs = 4000,
  minFps,
  windowMs
}: { skipFrames?: number; watchMs?: number; minFps?: number; windowMs?: number } = {}): FrameMonitor {
  const samples: number[] = [];
  let frames = 0;
  let last = -1;
  let measured = 0;
  let done = false;

  return {
    frame(now) {
      frames += 1;
      if (done) return false;
      if (last < 0 || frames <= skipFrames) {
        last = now;
        return false;
      }
      const frameTime = now - last;
      last = now;
      samples.push(frameTime);
      measured += frameTime;
      if (isSustainedDrop(samples, { minFps, windowMs })) {
        done = true;
        return true;
      }
      if (measured >= watchMs) done = true;
      return false;
    },
    pause() {
      last = -1;
    }
  };
}
