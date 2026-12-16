import type { ReactNode } from 'react';

/** A short mono label over a title. The slashes are decoration only. */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={className ? `kicker ${className}` : 'kicker'}>
      <span aria-hidden="true">// </span>
      {children}
    </p>
  );
}
