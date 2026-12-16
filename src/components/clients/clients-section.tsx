import Image from 'next/image';
import { Reveal } from '@/components/site/reveal';
import type { Client } from '@/content/clients';

/**
 * The published clients' logos on a navy band. Only logos the owner
 * loaded with each client's OK; with none the section is not rendered.
 */
export function ClientsSection({ clients }: { clients: readonly Client[] }) {
  if (clients.length === 0) return null;

  return (
    <section id="clientes" className="clients section section--dark" aria-labelledby="clientes-title">
      <div className="shell">
        <Reveal className="clients__layout">
          <div className="clients__intro">
            <h2 id="clientes-title" className="clients__title">
              Empresas que trabajan con sistemas de SDT
            </h2>
            <p className="clients__lead">Negocios que usan todos los días un sistema armado a su medida.</p>
          </div>
          <ul className="clients__grid">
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
            <li className="clients__cta">
              <p className="clients__cta-text">¿Tu negocio necesita su propio sistema?</p>
              <a className="btn btn--primary btn--sm" href="#contacto">
                Contá tu caso
              </a>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
