import type { ModuleId } from './modules';
import type { SolutionSlug } from './solutions';

export type ProblemArea = {
  id: 'datos' | 'stock' | 'ventas' | 'comunicacion' | 'tiempos';
  label: string;
  /** What goes wrong, in the visitor's everyday words. */
  problem: string;
  /** A possible answer, one line. */
  solution: string;
  modules: readonly ModuleId[];
  solutionSlug: SolutionSlug;
};

/** The five most common areas where problems show up, for the home's board. */
export const problemAreas: readonly ProblemArea[] = [
  {
    id: 'datos',
    label: 'Datos',
    problem: 'Todo está repartido entre planillas, cuadernos y mensajes.',
    solution: 'Un solo sistema con la información ordenada y reportes que se arman solos.',
    modules: ['clientes', 'reportes', 'caja'],
    solutionSlug: 'sistemas-de-gestion'
  },
  {
    id: 'stock',
    label: 'Stock',
    problem: 'El stock nunca coincide con lo que hay.',
    solution: 'Cada venta y cada compra lo actualizan solas, en todos lados.',
    modules: ['stock', 'compras', 'integraciones'],
    solutionSlug: 'integraciones'
  },
  {
    id: 'ventas',
    label: 'Ventas',
    problem: 'No te encuentran ni te pueden comprar online.',
    solution: 'Una tienda online que vende y cobra a cualquier hora.',
    modules: ['tienda', 'ventas', 'cobros'],
    solutionSlug: 'webs-y-tiendas'
  },
  {
    id: 'comunicacion',
    label: 'Comunicación',
    problem: 'Turnos, pedidos y consultas se pierden entre mensajes.',
    solution: 'Cada turno, pedido o consulta queda registrado, con su aviso.',
    modules: ['turnos', 'ordenes', 'reclamos'],
    solutionSlug: 'sistemas-de-gestion'
  },
  {
    id: 'tiempos',
    label: 'Tiempos',
    problem: 'Se van horas en tareas que se repiten todos los días.',
    solution: 'Recordatorios, reportes y comprobantes que salen solos.',
    modules: ['avisos', 'reportes', 'facturacion'],
    solutionSlug: 'automatizaciones'
  }
];
