import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import { getProblem } from '@/content/problems';
import { readCapabilityEnv, type CapabilityEnv } from '@/lib/capability';
import { HeroVisual, type FlowSceneProps } from './hero-visual';

// Only the device reading is faked; the real shouldUse3D rules decide.
vi.mock('@/lib/capability', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/capability')>();
  return { ...actual, readCapabilityEnv: vi.fn() };
});

const desktop: CapabilityEnv = {
  reducedMotion: false,
  saveData: false,
  webgl: true,
  deviceMemory: 8,
  cores: 8,
  viewportWidth: 1440,
  coarsePointer: false
};
const commonPhone: CapabilityEnv = { ...desktop, viewportWidth: 390, coarsePointer: true, deviceMemory: 4 };

const stock = getProblem('stock');
const turnos = getProblem('turnos');

const diagram = () => screen.getByRole('group', { name: /lo que entra/i });

/** A stand-in for the WebGL scene: jsdom has no WebGL. It hands its props out
 *  so a test can play the scene's part (ready, fallback). */
function fakeScene() {
  const props: { current: FlowSceneProps | null } = { current: null };
  function FakeScene(sceneProps: FlowSceneProps) {
    props.current = sceneProps;
    return <div data-testid="scene-3d">{sceneProps.problem.id}</div>;
  }
  const loadScene = vi.fn(() => Promise.resolve({ default: FakeScene }));
  return { props, loadScene };
}

describe('HeroVisual', () => {
  const originalIdle = Object.getOwnPropertyDescriptor(window, 'requestIdleCallback');

  beforeEach(() => {
    // jsdom has no requestIdleCallback: an immediate one keeps the tests fast.
    Object.defineProperty(window, 'requestIdleCallback', {
      configurable: true,
      writable: true,
      value: (callback: IdleRequestCallback) => window.setTimeout(() => callback({ didTimeout: false, timeRemaining: () => 50 }), 0)
    });
    vi.mocked(readCapabilityEnv).mockReturnValue(desktop);
  });

  afterEach(() => {
    vi.mocked(readCapabilityEnv).mockReset();
    if (originalIdle) Object.defineProperty(window, 'requestIdleCallback', originalIdle);
    else Reflect.deleteProperty(window, 'requestIdleCallback');
  });

  it('keeps the 2D diagram when the device does not qualify and never calls loadScene', async () => {
    vi.mocked(readCapabilityEnv).mockReturnValue(commonPhone);
    const { loadScene } = fakeScene();
    render(<HeroVisual problem={stock} loadScene={loadScene} />);

    await waitFor(() => expect(readCapabilityEnv).toHaveBeenCalled());
    expect(loadScene).not.toHaveBeenCalled();
    expect(diagram()).toBeVisible();
    expect(screen.queryByTestId('scene-3d')).not.toBeInTheDocument();
  });

  it('renders the 2D diagram first, before the device is read', () => {
    const { loadScene } = fakeScene();
    render(<HeroVisual problem={stock} loadScene={loadScene} />);

    expect(diagram()).toBeVisible();
    expect(readCapabilityEnv).not.toHaveBeenCalled();
    expect(loadScene).not.toHaveBeenCalled();
  });

  it('keeps the 2D diagram when loadScene rejects', async () => {
    const loadScene = vi.fn(() => Promise.reject(new Error('chunk failed to load')));
    render(<HeroVisual problem={stock} loadScene={loadScene} />);

    await waitFor(() => expect(loadScene).toHaveBeenCalledTimes(1));
    await act(async () => {}); // let the rejection settle
    expect(diagram()).toBeVisible();
    expect(screen.queryByTestId('scene-3d')).not.toBeInTheDocument();
  });

  it('hides the 2D diagram only after the scene calls onReady, and restores it on onFallback', async () => {
    const { props, loadScene } = fakeScene();
    render(<HeroVisual problem={stock} loadScene={loadScene} />);

    // Mounted but not ready: the scene sits invisible over the 2D diagram.
    const scene = await screen.findByTestId('scene-3d');
    expect(scene).not.toBeVisible();
    expect(diagram()).toBeVisible();

    act(() => props.current!.onReady());
    expect(scene).toBeVisible();
    expect(diagram()).not.toBeVisible();
    // Out of sight, the 2D lists stay readable for assistive tech; the scene is not.
    expect(within(diagram()).getByRole('list', { name: 'Entra' })).toBeInTheDocument();
    expect(scene.closest('[aria-hidden="true"]')).not.toBeNull();

    act(() => props.current!.onFallback());
    expect(screen.queryByTestId('scene-3d')).not.toBeInTheDocument();
    expect(diagram()).toBeVisible();

    // The fallback is permanent for the visit: no second load.
    await act(async () => {});
    expect(loadScene).toHaveBeenCalledTimes(1);
  });

  it('gives the scene the current problem, so it follows the chips', async () => {
    const { props, loadScene } = fakeScene();
    const { rerender } = render(<HeroVisual problem={stock} loadScene={loadScene} />);
    await screen.findByTestId('scene-3d');
    act(() => props.current!.onReady());

    rerender(<HeroVisual problem={turnos} loadScene={loadScene} />);
    expect(props.current!.problem).toBe(turnos);
    // The hidden 2D lists follow too.
    expect(within(diagram()).getByRole('list', { name: 'Entra' })).toHaveTextContent(turnos.inputs[0]);
  });

  it('stops animating the hidden 2D diagram once the 3D scene has taken over', async () => {
    const { props, loadScene } = fakeScene();
    const { container } = render(<HeroVisual problem={stock} loadScene={loadScene} />);
    await screen.findByTestId('scene-3d');
    expect(container.querySelectorAll('animateMotion').length).toBeGreaterThan(0);

    act(() => props.current!.onReady());
    await waitFor(() => expect(container.querySelectorAll('animateMotion')).toHaveLength(0));

    act(() => props.current!.onFallback());
    expect(container.querySelectorAll('animateMotion').length).toBeGreaterThan(0);
  });

  it('falls back to the 2D diagram when the scene throws while rendering', async () => {
    // React reports errors caught by a boundary on console.error; this one is expected.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenScene(): never {
      throw new Error('WebGL renderer could not be created');
    }
    const loadScene = vi.fn(() => Promise.resolve({ default: BrokenScene }));
    render(<HeroVisual problem={stock} loadScene={loadScene} />);

    await waitFor(() => expect(loadScene).toHaveBeenCalled());
    await act(async () => {}); // let the module resolve and the scene render
    expect(diagram()).toBeVisible();
    expect(screen.queryByTestId('scene-3d')).not.toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('never reads the device or loads 3D after unmounting', async () => {
    const { loadScene } = fakeScene();
    const { unmount } = render(<HeroVisual problem={stock} loadScene={loadScene} />);
    unmount();

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(readCapabilityEnv).not.toHaveBeenCalled();
    expect(loadScene).not.toHaveBeenCalled();
  });
});
