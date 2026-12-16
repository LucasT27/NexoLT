export type ModuleId =
  | 'stock'
  | 'ventas'
  | 'caja'
  | 'clientes'
  | 'compras'
  | 'turnos'
  | 'ordenes'
  | 'cobros'
  | 'reclamos'
  | 'facturacion'
  | 'reportes'
  | 'avisos'
  | 'integraciones'
  | 'tienda';

export type SystemModule = {
  id: ModuleId;
  label: string;
  /** One line shown on the module card. */
  summary: string;
};

export const modules: readonly SystemModule[] = [
  { id: 'stock', label: 'Stock', summary: 'Entradas, salidas y stock siempre al día.' },
  { id: 'ventas', label: 'Ventas', summary: 'Cada venta con su cliente, sus productos y su cobro.' },
  { id: 'caja', label: 'Caja', summary: 'Ingresos, egresos y el cierre de cada día.' },
  { id: 'clientes', label: 'Clientes', summary: 'Los datos y el historial de cada cliente.' },
  { id: 'compras', label: 'Compras y proveedores', summary: 'Lo que se compra, a quién y lo que falta pagar.' },
  { id: 'turnos', label: 'Agenda y turnos', summary: 'Turnos y reservas, con recordatorios.' },
  { id: 'ordenes', label: 'Pedidos y trabajos', summary: 'Cada pedido o trabajo con su estado, de principio a fin.' },
  { id: 'cobros', label: 'Cobros y deudas', summary: 'Quién pagó, quién debe y cuánto.' },
  { id: 'reclamos', label: 'Consultas y reclamos', summary: 'Cada consulta con su seguimiento hasta que se cierra.' },
  { id: 'facturacion', label: 'Facturación', summary: 'Los comprobantes salen de cada venta.' },
  { id: 'reportes', label: 'Reportes', summary: 'Cómo viene el negocio, en reportes que se arman solos.' },
  { id: 'avisos', label: 'Avisos automáticos', summary: 'Recordatorios y avisos que salen solos.' },
  { id: 'integraciones', label: 'Conexiones', summary: 'El sistema conectado con las herramientas que ya usás.' },
  { id: 'tienda', label: 'Ventas online', summary: 'Los pedidos de la web entran directo al sistema.' }
];

export function getModule(id: ModuleId): SystemModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}
