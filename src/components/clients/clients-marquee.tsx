import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Client } from '@/content/clients';

/** Logos per half of the track: enough for one half to outrun a wide screen. */
const MIN_PER_HALF = 18;
/** Seconds per logo, so the speed stays the same whatever the count. */
const SECONDS_PER_LOGO = 4.5;
/** Every logo covers about this many square px: a wide one comes out lower,
    a square one taller, and none outweighs the rest. */
const LOGO_AREA = 4800;

export function logoHeight(width: number, height: number): number {
  return Math.round(Math.sqrt(LOGO_AREA / (width / height)));
}

/**
 * The clients' logos running in a loop on a navy strip. The track holds the
 * same run twice and slides by half of itself, so the loop never shows a
 * seam; each half repeats the logos until it is wider than the screen.
 * Screen readers get each logo once: every copy after the first is hidden.
 * It pauses under the mouse; with reduced motion it stands still in a row.
 * Renders nothing without clients.
 */
export function ClientsMarquee({ clients }: { clients: readonly Client[] }) {
  if (clients.length === 0) return null;

  const repeats = Math.ceil(MIN_PER_HALF / clients.length);
  const half = Array.from({ length: repeats }, () => clients).flat();
  const track = [...half, ...half];
  const duration = `${half.length * SECONDS_PER_LOGO}s`;

  return (
    <section className="clients" aria-labelledby="clientes-title">
      <h2 id="clientes-title" className="kicker clients__title">
        <span aria-hidden="true">// </span>clientes
      </h2>
      <div className="clients__marquee">
        <ul className="clients__track" style={{ animationDuration: duration }}>
          {track.map((client, index) => {
            const copy = index >= clients.length;
            return (
              <li
                key={`${client.name}-${index}`}
                className={copy ? 'clients__item clients__item--copy' : 'clients__item'}
                aria-hidden={copy ? true : undefined}
              >
                <Image
                  className="clients__logo"
                  src={client.logo.src}
                  width={client.logo.width}
                  height={client.logo.height}
                  sizes="160px"
                  loading="eager"
                  style={{ '--logo-h': `${logoHeight(client.logo.width, client.logo.height)}px` } as CSSProperties}
                  alt={copy ? '' : client.name}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
