'use client';

import { Component, useCallback, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import type { Problem } from '@/content/problems';
import { readCapabilityEnv, shouldUse3D } from '@/lib/capability';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { FlowDiagram2D } from './flow-diagram-2d';

export type FlowSceneProps = { problem: Problem; onReady: () => void; onFallback: () => void };
type SceneModule = { default: ComponentType<FlowSceneProps> };

export type HeroVisualProps = {
  problem: Problem;
  /** Loads the 3D scene. Injected by tests; the default is a separate chunk. */
  loadScene?: () => Promise<SceneModule>;
};

const loadFlowScene = () => import('./flow-scene-3d');

/** Matches the opacity transition in globals.css (.hero-visual). */
const CROSSFADE_MS = 600;
const IDLE_TIMEOUT_MS = 4000;
const NO_IDLE_DELAY_MS = 1200;

/**
 * Runs `task` once the page has loaded and the main thread is idle, so the
 * 3D chunk never competes with the headline (the LCP) or the first paint.
 * Returns a cancel function.
 */
function whenPageIdle(task: () => void): () => void {
  let cancel = () => {};
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS });
      cancel = () => window.cancelIdleCallback?.(id);
    } else {
      const id = window.setTimeout(task, NO_IDLE_DELAY_MS);
      cancel = () => window.clearTimeout(id);
    }
  };
  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
    cancel = () => window.removeEventListener('load', schedule);
  }
  return () => cancel();
}

/** Any error thrown while the scene renders (WebGL could not start, a
 *  shader failed) ends the 3D attempt instead of breaking the hero. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * flat: 2D only, nothing decided yet (server and first client render).
 * loading: the device qualified and the scene chunk is on its way.
 * mounted: the scene renders invisibly over the 2D diagram.
 * live: the scene drew its first frames and has faded in over the 2D one.
 * fallback: 3D failed or was ruled out mid-visit; 2D for the rest of the visit.
 */
type Mode = 'flat' | 'loading' | 'mounted' | 'live' | 'fallback';

/**
 * The hero diagram. The 2D version always renders first and stays in the
 * page; on capable devices a 3D version of the same diagram loads after the
 * page is idle and fades in over the same box, so nothing shifts. Any
 * failure brings the 2D diagram straight back.
 */
export function HeroVisual({ problem, loadScene = loadFlowScene }: HeroVisualProps) {
  const motionAllowed = useMotionAllowed();
  const [mode, setMode] = useState<Mode>('flat');
  const [scene, setScene] = useState<SceneModule | null>(null);
  // The hidden 2D diagram stops animating once the crossfade has finished.
  const [flatParked, setFlatParked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cancelIdle = whenPageIdle(() => {
      if (cancelled) return;
      let qualifies = false;
      try {
        qualifies = shouldUse3D(readCapabilityEnv());
      } catch {
        qualifies = false;
      }
      if (!qualifies) return;

      setMode('loading');
      loadScene().then(
        (module) => {
          if (cancelled) return;
          setScene(module);
          setMode((current) => (current === 'loading' ? 'mounted' : current));
        },
        () => {
          if (!cancelled) setMode('fallback');
        }
      );
    });
    return () => {
      cancelled = true;
      cancelIdle();
    };
  }, [loadScene]);

  const handleReady = useCallback(() => {
    setMode((current) => (current === 'mounted' ? 'live' : current));
  }, []);

  const handleFallback = useCallback(() => {
    setMode('fallback');
    setScene(null);
  }, []);

  const sceneShown = scene !== null && (mode === 'mounted' || mode === 'live');
  const live = mode === 'live';

  // A visitor who turns on reduced motion mid-visit gets the still 2D diagram.
  useEffect(() => {
    if (!motionAllowed && sceneShown) handleFallback();
  }, [motionAllowed, sceneShown, handleFallback]);

  useEffect(() => {
    if (!live) {
      setFlatParked(false);
      return;
    }
    const id = window.setTimeout(() => setFlatParked(true), CROSSFADE_MS);
    return () => window.clearTimeout(id);
  }, [live]);

  const Scene = scene?.default;

  return (
    <div className="hero-visual" data-mode={mode}>
      {/* Stays in the accessibility tree while hidden: its lists are the
          text version of whatever the 3D scene draws. */}
      <div className="hero-visual__flat" style={{ opacity: live ? 0 : 1 }}>
        <FlowDiagram2D problem={problem} animated={motionAllowed && !(live && flatParked)} />
      </div>
      {sceneShown && Scene ? (
        <div className="hero-visual__scene" aria-hidden="true" style={{ opacity: live ? 1 : 0 }}>
          <SceneBoundary onError={handleFallback}>
            <Scene problem={problem} onReady={handleReady} onFallback={handleFallback} />
          </SceneBoundary>
        </div>
      ) : null}
    </div>
  );
}
