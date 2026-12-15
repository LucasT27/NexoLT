import Image from 'next/image';
import { SectionHeading } from '@/components/site/section-heading';
import type { Client } from '@/content/clients';

/**
 * The published clients' logos, in one quiet row. Only logos the owner
 * loaded with each client's OK; with none the section is not rendered.
 */
export function ClientsSection({ clients }: { clients: readonly Client[] }) {
  if (clients.length === 0) return null;

  return (
    <section id="clientes" className="clients" aria-labelledby="clientes-title">
      <div className="shell">
        <SectionHeading id="clientes-title" title="Con quiénes se trabajó" />
        <ul className="clients__list">
          {clients.map((client) => (
            <li key={client.name} className="clients__item">
              <Image
                className="clients__logo"
                src={client.logo.src}
                width={client.logo.width}
                height={client.logo.height}
                alt={client.name}
                loading="lazy"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
