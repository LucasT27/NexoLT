'use client';

import Image from 'next/image';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { Screenshot } from '@/content/projects';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { autoScrollDuration, scrollPositionAt } from './auto-scroll';

type ScrollScreenProps = { shot: Screenshot; label: string; sizes: string };

const KEY_STEP = 60;

/**
 * The screen of a device frame: a full-page screenshot that never takes the
 * page's scroll. The wheel and the finger always scroll the page (the
 * screen is overflow: hidden), and the screenshot moves only by these:
 * - a mouse resting on it runs it down at a steady speed, and leaving
 *   brings it back to the top; a wheel or a press during the run stops it;
 * - a tap (touch or pen) runs it down, stops it, or, at the bottom, brings
 *   it back up; with reduced motion a tap jumps one screen instead;
 * - with the focus on it, the arrow, page, Home and End keys scroll it.
 */
export function ScrollScreen({ shot, label, sizes }: ScrollScreenProps) {
  const motionAllowed = useMotionAllowed();
  const frame = useRef<number | null>(null);
  const pointerType = useRef<string>('mouse');

  const stop = () => {
    if (frame.current === null) return;
    cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    []
  );

  const maxTop = (screen: HTMLElement) => Math.max(0, screen.scrollHeight - screen.clientHeight);

  const runDown = (screen: HTMLElement) => {
    const from = screen.scrollTop;
    const to = maxTop(screen);
    if (to <= from) return;

    stop();
    const duration = autoScrollDuration(to - from);
    let start: number | null = null;
    const step = (now: number) => {
      if (start === null) start = now;
      const top = scrollPositionAt(now - start, from, to, duration);
      screen.scrollTop = top;
      frame.current = top < to ? requestAnimationFrame(step) : null;
    };
    frame.current = requestAnimationFrame(step);
  };

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !motionAllowed) return;
    runDown(event.currentTarget);
  };

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    stop();
    event.currentTarget.scrollTo({ top: 0, behavior: motionAllowed ? 'smooth' : 'auto' });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerType.current = event.pointerType;
    if (event.pointerType === 'mouse') stop();
  };

  // Taps only: the mouse has hover for the same thing.
  const onClick = (event: { currentTarget: HTMLDivElement }) => {
    if (pointerType.current === 'mouse') return;
    const screen = event.currentTarget;
    if (frame.current !== null) {
      stop();
      return;
    }
    if (screen.scrollTop >= maxTop(screen) - 1) {
      screen.scrollTo({ top: 0, behavior: motionAllowed ? 'smooth' : 'auto' });
    } else if (motionAllowed) {
      runDown(screen);
    } else {
      screen.scrollTop = Math.min(maxTop(screen), screen.scrollTop + screen.clientHeight);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    stop();
    const screen = event.currentTarget;
    const page = screen.clientHeight * 0.9;
    const moves: Record<string, number> = {
      ArrowDown: screen.scrollTop + KEY_STEP,
      ArrowUp: screen.scrollTop - KEY_STEP,
      PageDown: screen.scrollTop + page,
      PageUp: screen.scrollTop - page,
      Home: 0,
      End: maxTop(screen)
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    screen.scrollTop = Math.min(maxTop(screen), Math.max(0, moves[event.key]));
  };

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="scroll-screen"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onWheel={stop}
      onKeyDown={onKeyDown}
    >
      <Image
        className="scroll-screen__shot"
        src={shot.src}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        quality={90}
        alt=""
        loading="lazy"
      />
    </div>
  );
}
