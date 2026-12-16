import type { ModuleId } from './modules';

export type ProblemId =
  | 'stock'
  | 'planillas'
  | 'numeros'
  | 'turnos'
  | 'consorcios'
  | 'integraciones'
  | 'repetitivo'
  | 'online';

export type Problem = {
  id: ProblemId;
  /** In the visitor's voice (first person), answering "¿Qué te pasa?". */
  phrase: string;
  /** The line under the phrase: what changes once it is solved. */
  outcome: string;
  modules: ModuleId[];
};

// The ids are kept: mail links use ?problema=turnos and ?problema=consorcios.
export const problems: readonly Problem[] = [
  {
    id: 'stock',
    phrase: 'El stock nunca coincide con lo que hay.',
    outcome: 'Cada venta y cada compra mueven el stock solas.',
    modules: ['stock', 'ventas', 'caja']
  },
  {
    id: 'planillas',
    phrase: 'Tengo los datos repartidos entre planillas, cuadernos y WhatsApp.',
    outcome: 'Toda la información del negocio, ordenada y fácil de encontrar.',
    modules: ['clientes', 'ventas', 'avisos', 'reportes']
  },
  {
    id: 'numeros',
    phrase: 'No sé bien cuánto vendí ni cuánto entró este mes.',
    outcome: 'Ventas, caja y reportes muestran cómo viene el mes.',
    modules: ['ventas', 'caja', 'cobros', 'reportes']
  },
  {
    id: 'turnos',
    phrase: 'Los pedidos, turnos o trabajos se anotan en papel y se pierden.',
    outcome: 'Cada pedido, turno o trabajo queda cargado, con su estado y su aviso.',
    modules: ['turnos', 'ordenes', 'clientes', 'avisos']
  },
  {
    id: 'consorcios',
    phrase: 'Los reclamos y consultas de los clientes se pierden entre mensajes.',
    outcome: 'Cada consulta queda registrada, con quién la atiende y cómo sigue.',
    modules: ['reclamos', 'clientes', 'avisos']
  },
  {
    id: 'integraciones',
    phrase: 'Cargo lo mismo en MercadoLibre, en la planilla y en el sistema.',
    outcome: 'Se carga una vez y los datos pasan solos de un lado al otro.',
    modules: ['integraciones', 'ventas', 'stock']
  },
  {
    id: 'repetitivo',
    phrase: 'Pierdo horas en tareas que se repiten todos los días.',
    outcome: 'El sistema se encarga y vos revisás.',
    modules: ['avisos', 'reportes', 'facturacion']
  },
  {
    id: 'online',
    phrase: 'No me encuentran en internet o no puedo vender online.',
    outcome: 'Tu negocio aparece en internet y te pueden comprar a cualquier hora.',
    modules: ['tienda', 'ventas', 'stock']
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
