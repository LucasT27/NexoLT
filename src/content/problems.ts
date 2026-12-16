import type { ModuleId } from './modules';

export type ProblemId = 'stock' | 'planillas' | 'repetitivo' | 'online' | 'integraciones' | 'turnos' | 'consorcios';

export type Problem = {
  id: ProblemId;
  phrase: string;
  solution: string;
  modules: ModuleId[];
};

export const problems: readonly Problem[] = [
  {
    id: 'stock',
    phrase: 'El stock nunca coincide',
    solution: 'Gestión de stock, ventas y caja',
    modules: ['stock', 'ventas', 'caja']
  },
  {
    id: 'planillas',
    phrase: 'Todo vive en planillas y WhatsApp',
    solution: 'Sistema centralizado con avisos automáticos',
    modules: ['clientes', 'ventas', 'whatsapp', 'reportes']
  },
  {
    id: 'repetitivo',
    phrase: 'Pierdo horas en tareas repetitivas',
    solution: 'Automatización de pasos y avisos',
    modules: ['whatsapp', 'reportes', 'facturacion']
  },
  {
    id: 'online',
    phrase: 'No me encuentran ni me compran online',
    solution: 'Web comercial o tienda online con cobro',
    modules: ['tienda', 'ventas', 'stock']
  },
  {
    id: 'integraciones',
    phrase: 'Mis herramientas no se hablan',
    solution: 'Integración entre MercadoLibre, MercadoPago, planillas y sistema',
    modules: ['integraciones', 'ventas', 'stock']
  },
  {
    id: 'turnos',
    phrase: 'Turnos y órdenes de trabajo en papel',
    solution: 'Sistema de turnos y órdenes (talleres, servicios)',
    modules: ['turnos', 'ordenes', 'clientes', 'whatsapp']
  },
  {
    id: 'consorcios',
    phrase: 'Expensas y reclamos por todos lados',
    solution: 'Gestión de consorcios: expensas, reclamos, avisos',
    modules: ['expensas', 'reclamos', 'whatsapp']
  }
];


export function isProblemId(value: unknown): value is ProblemId {
  return typeof value === 'string' && problems.some((p) => p.id === value);
}

export function getProblem(id: ProblemId): Problem {
  const found = problems.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown problem: ${id}`);
  return found;
}
