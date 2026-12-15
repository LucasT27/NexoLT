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
  metric: { label: string; value: string };
};

export const modules: readonly SystemModule[] = [
  { id: 'stock', label: 'Stock', metric: { label: 'Productos con faltante', value: '12' } },
  { id: 'ventas', label: 'Ventas', metric: { label: 'Ventas del día', value: '38' } },
  { id: 'caja', label: 'Caja', metric: { label: 'Caja del día', value: 'Cerrada' } },
  { id: 'clientes', label: 'Clientes', metric: { label: 'Clientes activos', value: '240' } },
  { id: 'socios', label: 'Socios', metric: { label: 'Cuotas al día', value: '86%' } },
  { id: 'turnos', label: 'Turnos', metric: { label: 'Turnos de hoy', value: '14' } },
  { id: 'ordenes', label: 'Órdenes de trabajo', metric: { label: 'Órdenes abiertas', value: '9' } },
  { id: 'expensas', label: 'Expensas', metric: { label: 'Unidades al día', value: '42 de 48' } },
  { id: 'reclamos', label: 'Reclamos', metric: { label: 'Reclamos abiertos', value: '5' } },
  { id: 'facturacion', label: 'Facturación', metric: { label: 'Comprobantes emitidos', value: '27' } },
  { id: 'reportes', label: 'Reportes', metric: { label: 'Informes listos', value: '6' } },
  { id: 'whatsapp', label: 'Avisos por WhatsApp', metric: { label: 'Avisos enviados', value: '31' } },
  { id: 'integraciones', label: 'Integraciones', metric: { label: 'Herramientas conectadas', value: '3' } },
  { id: 'tienda', label: 'Tienda online', metric: { label: 'Pedidos nuevos', value: '7' } }
];

export function getModule(id: ModuleId): SystemModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}
