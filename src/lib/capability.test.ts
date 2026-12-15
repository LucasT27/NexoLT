import { afterEach, describe, expect, it, vi } from 'vitest';
import { isSustainedDrop, readCapabilityEnv, shouldUse3D, type CapabilityEnv } from './capability';

const desktop: CapabilityEnv = {
  reducedMotion: false,
  saveData: false,
  webgl: true,
  deviceMemory: 8,
  cores: 8,
  viewportWidth: 1440,
  coarsePointer: false
};

describe('shouldUse3D', () => {
  it('desktop gets 3D', () => expect(shouldUse3D(desktop)).toBe(true));

  it('reduced motion, save-data or no WebGL never get 3D', () => {
    expect(shouldUse3D({ ...desktop, reducedMotion: true })).toBe(false);
    expect(shouldUse3D({ ...desktop, saveData: true })).toBe(false);
    expect(shouldUse3D({ ...desktop, webgl: false })).toBe(false);
  });

  it('weak desktop (deviceMemory < 4) stays 2D', () => expect(shouldUse3D({ ...desktop, deviceMemory: 2 })).toBe(false));

  it('desktop browsers that hide memory and cores (Safari, Firefox) still get 3D', () => {
    expect(shouldUse3D({ ...desktop, deviceMemory: undefined, cores: undefined })).toBe(true);
  });

  // Owner's ruling: speed wins on phones. No phone gets 3D, however capable.
  it('phones never get 3D, however capable', () => {
    const phone = { ...desktop, viewportWidth: 390, coarsePointer: true };
    expect(shouldUse3D({ ...phone, deviceMemory: 4, cores: 8 })).toBe(false);
    expect(shouldUse3D({ ...phone, deviceMemory: 8, cores: 8 })).toBe(false);
    expect(shouldUse3D({ ...phone, deviceMemory: 16, cores: 16 })).toBe(false);
    expect(shouldUse3D({ ...phone, deviceMemory: undefined, cores: undefined })).toBe(false);
  });

  it('3D starts at a 1024 px wide desktop', () => {
    expect(shouldUse3D({ ...desktop, viewportWidth: 1024 })).toBe(true);
    expect(shouldUse3D({ ...desktop, viewportWidth: 1023 })).toBe(false);
    // A narrow window on a strong desktop is treated like a small screen too.
    expect(shouldUse3D({ ...desktop, viewportWidth: 800, deviceMemory: 32, cores: 32 })).toBe(false);
  });

  it('touch screens never get 3D, even wide ones', () => {
    const tablet = { ...desktop, viewportWidth: 1180, coarsePointer: true };
    expect(shouldUse3D({ ...tablet, deviceMemory: 8, cores: 8 })).toBe(false);
    expect(shouldUse3D({ ...tablet, deviceMemory: undefined, cores: undefined })).toBe(false);
  });
});

describe('isSustainedDrop', () => {
  it('detects a sustained frame drop', () => {
    expect(isSustainedDrop(Array(120).fill(16.7))).toBe(false);
    expect(isSustainedDrop(Array(60).fill(50))).toBe(true);
    expect(isSustainedDrop([50, 50])).toBe(false); // not enough data to cover the window
  });

  it('judges only the frames covering the last window', () => {
    // A slow start (shader compile, first layout) followed by two smooth seconds is fine.
    expect(isSustainedDrop([...Array(40).fill(60), ...Array(130).fill(16.7)])).toBe(false);
    // Smooth at first, then two slow seconds, is a drop.
    expect(isSustainedDrop([...Array(130).fill(16.7), ...Array(50).fill(45)])).toBe(true);
  });

  it('accepts its own threshold and window', () => {
    const frames = Array(60).fill(25); // 40 fps over 1.5 s
    expect(isSustainedDrop(frames, { minFps: 45, windowMs: 1000 })).toBe(true);
    expect(isSustainedDrop(frames, { minFps: 30, windowMs: 1000 })).toBe(false);
    expect(isSustainedDrop(frames, { windowMs: 2000 })).toBe(false); // only 1.5 s of data
  });
});

describe('readCapabilityEnv', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  const originalInnerWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');

  function stubBrowser({
    width = 1440,
    queries = [] as string[],
    deviceMemory = 8 as number | null, // null: the browser does not expose it
    cores = 8,
    saveData = false
  } = {}) {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({ matches: queries.includes(query), media: query })
    });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: cores });
    if (deviceMemory !== null) Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: deviceMemory });
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData } });
  }

  function stubWebGL(context: unknown) {
    return vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => context) as never);
  }

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    if (originalInnerWidth) Object.defineProperty(window, 'innerWidth', originalInnerWidth);
    // Own properties shadow jsdom's; deleting them brings the originals back.
    Reflect.deleteProperty(navigator, 'hardwareConcurrency');
    Reflect.deleteProperty(navigator, 'deviceMemory');
    Reflect.deleteProperty(navigator, 'connection');
  });

  it('reads the device signals and probes WebGL2, then releases the probe context', () => {
    stubBrowser({ width: 1280, deviceMemory: 16, cores: 12 });
    const loseContext = vi.fn();
    const getContext = stubWebGL({ getExtension: (name: string) => (name === 'WEBGL_lose_context' ? { loseContext } : null) });

    expect(readCapabilityEnv()).toEqual({
      reducedMotion: false,
      saveData: false,
      webgl: true,
      deviceMemory: 16,
      cores: 12,
      viewportWidth: 1280,
      coarsePointer: false
    });
    expect(getContext).toHaveBeenCalledWith('webgl2', expect.objectContaining({ failIfMajorPerformanceCaveat: true }));
    expect(loseContext).toHaveBeenCalledTimes(1);
  });

  it('reports no WebGL when the context cannot be created or the probe throws', () => {
    stubBrowser();
    stubWebGL(null);
    expect(readCapabilityEnv().webgl).toBe(false);

    vi.restoreAllMocks();
    stubBrowser();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readCapabilityEnv().webgl).toBe(false);
  });

  it('reads reduced motion, save-data, a coarse pointer and missing memory', () => {
    stubBrowser({
      width: 390,
      queries: ['(prefers-reduced-motion: reduce)', '(pointer: coarse)'],
      deviceMemory: null,
      saveData: true
    });
    stubWebGL(null);
    expect(readCapabilityEnv()).toMatchObject({
      reducedMotion: true,
      saveData: true,
      deviceMemory: undefined,
      viewportWidth: 390,
      coarsePointer: true
    });
  });

  it('does not spend a GPU context on a device the other signals already rule out', () => {
    stubBrowser({ width: 390, queries: ['(pointer: coarse)'], deviceMemory: 4 });
    const getContext = stubWebGL({ getExtension: () => null });

    const env = readCapabilityEnv();
    expect(getContext).not.toHaveBeenCalled();
    expect(env.webgl).toBe(false);
    expect(shouldUse3D(env)).toBe(false);
  });
});
