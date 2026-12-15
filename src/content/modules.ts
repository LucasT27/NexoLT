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
};

export const modules: readonly SystemModule[] = [
  { id: 'stock', label: 'Stock' },
  { id: 'ventas', label: 'Ventas' },
  { id: 'caja', label: 'Caja' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'socios', label: 'Socios' },
  { id: 'turnos', label: 'Turnos' },
  { id: 'ordenes', label: 'Órdenes de trabajo' },
  { id: 'expensas', label: 'Expensas' },
  { id: 'reclamos', label: 'Reclamos' },
  { id: 'facturacion', label: 'Facturación' },
  { id: 'reportes', label: 'Reportes' },
  { id: 'whatsapp', label: 'Avisos por WhatsApp' },
  { id: 'integraciones', label: 'Integraciones' },
  { id: 'tienda', label: 'Tienda online' }
];

export function getModule(id: ModuleId): SystemModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}
