import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: no-preference)';

/**
 * True once mounted when the visitor has not asked for reduced motion.
 * It is false on the server and on the first client render, so the server
 * HTML and the hydrated markup match and nothing moves before the
 * preference is known. It follows the preference if it changes later.
 */
export function useMotionAllowed(): boolean {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(QUERY);
    const update = () => setAllowed(media.matches);
    update();
    // Safari before 14 only has the older addListener API.
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  return allowed;
}
