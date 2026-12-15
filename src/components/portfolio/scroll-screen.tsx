'use client';

import Image from 'next/image';
import { useEffect, useRef, type PointerEvent } from 'react';
import type { Screenshot } from '@/content/projects';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { autoScrollDuration, scrollPositionAt } from './auto-scroll';

type ScrollScreenProps = { shot: Screenshot; label: string; sizes: string };

/**
 * The screen of a device frame: a full-page screenshot in a native scroll
 * container, so the finger and the keyboard scroll it with no code. A mouse
 * resting on it runs the page down at a steady speed, and leaving brings it
 * back to the top. Any wheel, key or press during the run hands control back.
 */
export function ScrollScreen({ shot, label, sizes }: ScrollScreenProps) {
  const motionAllowed = useMotionAllowed();
  const frame = useRef<number | null>(null);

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

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !motionAllowed) return;
    const screen = event.currentTarget;
    const from = screen.scrollTop;
    const to = screen.scrollHeight - screen.clientHeight;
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

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    stop();
    // A touch pan also ends in pointerleave: the finger's scroll stays put.
    if (event.pointerType !== 'mouse') return;
    event.currentTarget.scrollTo({ top: 0, behavior: motionAllowed ? 'smooth' : 'auto' });
  };

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="scroll-screen"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={stop}
      onWheel={stop}
      onKeyDown={stop}
    >
      <Image
        className="scroll-screen__shot"
        src={shot.src}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        alt=""
        loading="lazy"
      />
    </div>
  );
}
