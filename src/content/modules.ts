export type ModuleId =
  | 'stock'
  | 'ventas'
  | 'caja'
  | 'clientes'
  | 'socios'
  | 'turnos'
  | 'ordenes'
  | 'expensas'
  | 'reclamos'
  | 'facturacion'
  | 'reportes'
  | 'whatsapp'
  | 'integraciones'
  | 'tienda';

export type SystemModule = {
  id: ModuleId;
  label: string;
  /** One line shown on the module card. */
  summary: string;
};

export const modules: readonly SystemModule[] = [
  { id: 'stock', label: 'Stock', summary: 'Cada entrada y salida queda registrada, y el stock coincide con lo que hay.' },
  { id: 'ventas', label: 'Ventas', summary: 'Cada venta queda cargada con el cliente, los productos y el cobro.' },
  { id: 'caja', label: 'Caja', summary: 'Ingresos y egresos del día, con el cierre de caja hecho.' },
  { id: 'clientes', label: 'Clientes', summary: 'Los datos y el historial de cada cliente, en un solo lugar.' },
  { id: 'socios', label: 'Socios', summary: 'Altas, cuotas y estado de cada socio, siempre al día.' },
  { id: 'turnos', label: 'Turnos', summary: 'La agenda de turnos, con recordatorios automáticos.' },
  { id: 'ordenes', label: 'Órdenes de trabajo', summary: 'Cada trabajo con su estado, desde que entra hasta que se entrega.' },
  { id: 'expensas', label: 'Expensas', summary: 'Las expensas de cada unidad, calculadas y con los pagos registrados.' },
  { id: 'reclamos', label: 'Reclamos', summary: 'Cada reclamo con su seguimiento, hasta que se resuelve.' },
  { id: 'facturacion', label: 'Facturación', summary: 'Los comprobantes salen de cada venta, sin cargar dos veces.' },
  { id: 'reportes', label: 'Reportes', summary: 'Los números del negocio en reportes que se arman solos.' },
  { id: 'whatsapp', label: 'Avisos por WhatsApp', summary: 'Avisos automáticos por WhatsApp para turnos, pedidos y cobros.' },
  { id: 'integraciones', label: 'Integraciones', summary: 'Tus herramientas, como MercadoLibre o MercadoPago, pasándose los datos solas.' },
  { id: 'tienda', label: 'Tienda online', summary: 'Una tienda online conectada con tu stock y tus cobros.' }
];

export function getModule(id: ModuleId): SystemModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}
