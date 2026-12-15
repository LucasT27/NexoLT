import { getModule, type ModuleId } from './modules';

export type ProblemId = 'stock' | 'planillas' | 'repetitivo' | 'online' | 'integraciones' | 'turnos' | 'consorcios';

export type ChaosItem = { kind: 'message' | 'sheet' | 'note'; text: string };

export type Problem = {
  id: ProblemId;
  phrase: string;
  solution: string;
  inputs: [string, string, string];
  outputs: [string, string, string];
  chaos: ChaosItem[];
  events: string[];
  modules: ModuleId[];
  /**
   * The builder board once this problem is solved: one state per suggested
   * module, answering the chaos above ("Stock: 14 / Real: 9" becomes
   * "Stock: 9 · sincronizado"). Illustrative system states, not results.
   */
  board: Partial<Record<ModuleId, string>>;
};

export const problems: readonly Problem[] = [
  {
    id: 'stock',
    phrase: 'El stock nunca coincide',
    solution: 'Gestión de stock, ventas y caja',
    inputs: ['Ventas por WhatsApp', 'Planilla de stock', 'Ventas de mostrador'],
    outputs: ['Stock al día', 'Caja cerrada', 'Reportes'],
    chaos: [
      { kind: 'message', text: '¿Quedan de los azules?' },
      { kind: 'sheet', text: 'Stock: 14 / Real: 9' },
      { kind: 'note', text: 'Vendí 3 y no los anoté' },
      { kind: 'message', text: 'Me dijeron que había' }
    ],
    events: ['Venta registrada', 'Stock −1', 'Aviso por WhatsApp', 'Caja actualizada'],
    modules: ['stock', 'ventas', 'caja'],
    board: { stock: 'Stock: 9 · sincronizado', ventas: 'Las 3 ventas, anotadas', caja: 'Caja cerrada, sin diferencias' }
  },
  {
    id: 'planillas',
    phrase: 'Todo vive en planillas y WhatsApp',
    solution: 'Sistema centralizado con avisos automáticos',
    inputs: ['Planillas sueltas', 'Chats de WhatsApp', 'Listas de contactos'],
    outputs: ['Datos en un solo lugar', 'Avisos automáticos', 'Reportes'],
    chaos: [
      { kind: 'sheet', text: 'clientes_final_v3.xlsx' },
      { kind: 'message', text: 'Pasame el dato de nuevo' },
      { kind: 'note', text: 'Falta cargar lo de ayer' },
      { kind: 'sheet', text: 'Dos filas para el mismo cliente' }
    ],
    events: ['Dato cargado una sola vez', 'Cliente actualizado', 'Aviso por WhatsApp', 'Reporte listo'],
    modules: ['clientes', 'ventas', 'whatsapp', 'reportes'],
    board: {
      clientes: 'Una sola fila por cliente',
      ventas: 'Lo de ayer, cargado',
      whatsapp: 'Dato enviado sin pedirlo',
      reportes: 'Una sola versión, sin _final_v3'
    }
  },
  {
    id: 'repetitivo',
    phrase: 'Pierdo horas en tareas repetitivas',
    solution: 'Automatización de pasos y avisos',
    inputs: ['Datos copiados a mano', 'Recordatorios manuales', 'Informes armados a mano'],
    outputs: ['Pasos automáticos', 'Avisos programados', 'Horas libres'],
    chaos: [
      { kind: 'note', text: 'Copiar, pegar, repetir' },
      { kind: 'message', text: 'Acordate de avisarle hoy' },
      { kind: 'sheet', text: 'Informe del lunes (otra vez)' },
      { kind: 'note', text: 'Cargar la misma factura dos veces' }
    ],
    events: ['Dato recibido', 'Paso automático ejecutado', 'Comprobante emitido', 'Aviso enviado'],
    modules: ['whatsapp', 'reportes', 'facturacion'],
    board: { whatsapp: 'Aviso de hoy, enviado', reportes: 'Informe del lunes, listo', facturacion: 'Factura cargada una vez' }
  },
  {
    id: 'online',
    phrase: 'No me encuentran ni me compran online',
    solution: 'Web comercial o tienda online con cobro',
    inputs: ['Consultas por mensaje', 'Catálogo en fotos', 'Cobros por transferencia'],
    outputs: ['Tienda online', 'Cobro en la web', 'Stock sincronizado'],
    chaos: [
      { kind: 'message', text: '¿Tenés precios? ¿Hacen envíos?' },
      { kind: 'note', text: 'Catálogo en PDF desactualizado' },
      { kind: 'message', text: 'Te transferí, ¿lo viste?' },
      { kind: 'sheet', text: 'Pedidos anotados a mano' }
    ],
    events: ['Pedido nuevo en la tienda', 'Cobro acreditado', 'Stock −1', 'Aviso al cliente'],
    modules: ['tienda', 'ventas', 'stock'],
    board: { tienda: 'Catálogo con precios, al día', ventas: 'Cobro acreditado, pedido anotado', stock: 'Stock sincronizado con la tienda' }
  },
  {
    id: 'integraciones',
    phrase: 'Mis herramientas no se hablan',
    solution: 'Integración entre MercadoLibre, MercadoPago, planillas y sistema',
    inputs: ['Ventas de MercadoLibre', 'Cobros de MercadoPago', 'Planilla propia'],
    outputs: ['Ventas unificadas', 'Stock sincronizado', 'Cobros conciliados'],
    chaos: [
      { kind: 'sheet', text: 'Ventas ML copiadas a mano' },
      { kind: 'note', text: 'El cobro no figura en la planilla' },
      { kind: 'message', text: 'Se vendió algo que no había' },
      { kind: 'sheet', text: 'Tres listados, tres totales' }
    ],
    events: ['Venta en MercadoLibre', 'Cobro en MercadoPago', 'Stock actualizado', 'Planilla al día'],
    modules: ['integraciones', 'ventas', 'stock'],
    board: { integraciones: 'Cada cobro figura en la planilla', ventas: 'Un listado, un total', stock: 'Stock sincronizado con MercadoLibre' }
  },
  {
    id: 'turnos',
    phrase: 'Turnos y órdenes de trabajo en papel',
    solution: 'Sistema de turnos y órdenes (talleres, servicios)',
    inputs: ['Agenda en papel', 'Órdenes escritas a mano', 'Consultas por mensaje'],
    outputs: ['Agenda de turnos', 'Órdenes con historial', 'Recordatorios al cliente'],
    chaos: [
      { kind: 'note', text: 'Turno anotado en el cuaderno' },
      { kind: 'message', text: '¿A qué hora era mi turno?' },
      { kind: 'sheet', text: 'Orden 118: falta el repuesto' },
      { kind: 'note', text: 'Dos clientes a la misma hora' }
    ],
    events: ['Turno reservado', 'Orden de trabajo abierta', 'Aviso por WhatsApp', 'Trabajo entregado'],
    modules: ['turnos', 'ordenes', 'clientes', 'whatsapp'],
    board: {
      turnos: 'Un cliente por horario',
      ordenes: 'Orden 118 · repuesto pedido',
      clientes: 'Turno guardado en su ficha',
      whatsapp: 'Recordatorio con la hora, enviado'
    }
  },
  {
    id: 'consorcios',
    phrase: 'Expensas y reclamos por todos lados',
    solution: 'Gestión de consorcios: expensas, reclamos, avisos',
    inputs: ['Expensas en planilla', 'Reclamos por mensaje', 'Avisos en el pizarrón'],
    outputs: ['Expensas al día', 'Reclamos con seguimiento', 'Avisos a cada unidad'],
    chaos: [
      { kind: 'sheet', text: 'Expensas: 6 unidades sin identificar' },
      { kind: 'message', text: 'Hace una semana que no funciona la luz del palier' },
      { kind: 'note', text: 'Aviso pegado en el ascensor' },
      { kind: 'message', text: '¿Cuánto se paga este mes?' }
    ],
    events: ['Expensa emitida', 'Reclamo registrado', 'Aviso por WhatsApp', 'Reclamo resuelto'],
    modules: ['expensas', 'reclamos', 'whatsapp'],
    board: { expensas: '6 unidades identificadas', reclamos: 'Luz del palier · en curso', whatsapp: 'Aviso enviado a cada unidad' }
  }
];

export const heroProblemIds: readonly ProblemId[] = ['stock', 'planillas', 'repetitivo', 'online', 'turnos'];

export function isProblemId(value: unknown): value is ProblemId {
  return typeof value === 'string' && problems.some((p) => p.id === value);
}

/** What a module's tile says on the board for the chosen problem: the
 *  problem's own state for its suggested modules, the module's otherwise. */
export function boardState(problem: Problem, moduleId: ModuleId): string {
  return problem.board[moduleId] ?? getModule(moduleId).state;
}

export function getProblem(id: ProblemId): Problem {
  const found = problems.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown problem: ${id}`);
  return found;
}
