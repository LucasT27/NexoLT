import type { SolutionSlug } from './solutions';

export type Screenshot = { src: string; width: number; height: number };

export type Project = {
  slug: string;
  name: string;
  rubro: string;
  /** Public address; absent for internal systems. */
  url?: string;
  /** What the client needed to solve, in everyday words. No technical terms. */
  challenge: string;
  /** What was built, as a short overview. No technologies or technical details. */
  done: string;
  solutions: readonly SolutionSlug[];
  /** The phone screenshot is optional: without it the page shows the browser alone. */
  screenshots: { desktop: Screenshot; mobile?: Screenshot };
  published: boolean;
};

/**
 * Real projects, named by rubro only (no client names, logos or links).
 * Screenshots under /projects/<slug>/ show fictitious data. An entry stays
 * unpublished until it has its screenshots.
 */
export const projects: readonly Project[] = [
  {
    slug: 'taller-de-motos',
    name: 'Gestión de taller',
    rubro: 'Taller de motos',
    challenge: 'Presupuestos, services y el historial de cada moto estaban en papel y planillas sueltas.',
    done: 'Presupuestos con seña y saldo, tablero de órdenes por estado, checklist de service e historial por patente, con documentos listos para imprimir.',
    solutions: ['sistemas-de-gestion'],
    screenshots: { desktop: { src: '/projects/taller-de-motos/desktop.jpg', width: 1440, height: 1099 } },
    published: true
  },
  {
    slug: 'consorcios',
    name: 'Seguimiento de consorcios',
    rubro: 'Administración de consorcios',
    challenge: 'Los reclamos de cada edificio se seguían entre llamadas y mensajes, y se perdía quién los atendía y qué faltaba.',
    done: 'Un tablero por edificio con tareas por vencimiento, agenda, archivos e historial de cada unidad, con búsqueda en todo.',
    solutions: ['sistemas-de-gestion'],
    screenshots: { desktop: { src: '/projects/consorcios/desktop.jpg', width: 1440, height: 1189 } },
    published: true
  },
  {
    slug: 'tienda-online',
    name: 'Tienda online',
    rubro: 'Importaciones',
    challenge: 'Las ventas eran por mensajes, sin cobro online y con el stock llevado a mano.',
    done: 'Catálogo, cobro online, envíos calculados, cuentas de clientes y un panel para pedidos y stock.',
    solutions: ['webs-y-tiendas', 'integraciones'],
    screenshots: {
      desktop: { src: '/projects/tienda-online/desktop.jpg', width: 1440, height: 3200 },
      mobile: { src: '/projects/tienda-online/mobile.jpg', width: 780, height: 4800 }
    },
    published: true
  },
  {
    slug: 'dispensario',
    name: 'Gestión de dispensario',
    rubro: 'Dispensario medicinal',
    challenge: 'Ventas, stock por gramo, caja y reportes estaban repartidos entre planillas y mensajes, y los números del mes no cerraban.',
    done: 'Un sistema de escritorio con stock por lote, ventas, caja diaria, cierres mensuales y reportes, que se actualiza solo.',
    solutions: ['sistemas-de-gestion'],
    // Unpublished until it has screenshots with fictitious data.
    screenshots: { desktop: { src: '/projects/dispensario/desktop.jpg', width: 1440, height: 900 } },
    published: false
  }
];

export function publishedProjects(list: readonly Project[] = projects): Project[] {
  return list.filter((p) => p.published);
}

export function projectAddress(project: Project): string {
  if (!project.url) return project.name;
  try {
    return new URL(project.url).hostname.replace(/^www\./, '');
  } catch {
    return project.name;
  }
}
