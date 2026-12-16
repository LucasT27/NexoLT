'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMotionAllowed } from '@/lib/use-motion-allowed';

/**
 * Fades its content in when it first scrolls into view. Content that is
 * already on screen at mount, or any visit without motion or without
 * IntersectionObserver, is never hidden.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();
  const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!allowed || !el || typeof IntersectionObserver === 'undefined') return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // on screen at mount: never hide
    setState('hidden');
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState('shown');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [allowed]);

  return (
    <div ref={ref} className={className ? `reveal ${className}` : 'reveal'} data-reveal={state === 'idle' ? undefined : state}>
      {children}
    </div>
  );
}
