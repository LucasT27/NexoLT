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
  /**
   * What the module's tile on the builder board says when the chosen
   * problem does not suggest it (the problem's own board says more, see
   * Problem.board). A state of the illustrative system, never a business
   * figure: no counts of clients or sales, no percentages.
   */
  state: string;
};

export const modules: readonly SystemModule[] = [
  { id: 'stock', label: 'Stock', state: 'Stock sincronizado' },
  { id: 'ventas', label: 'Ventas', state: 'Ventas anotadas al momento' },
  { id: 'caja', label: 'Caja', state: 'Caja cerrada' },
  { id: 'clientes', label: 'Clientes', state: 'Una ficha por cliente' },
  { id: 'socios', label: 'Socios', state: 'Padrón al día' },
  { id: 'turnos', label: 'Turnos', state: 'Agenda al día' },
  { id: 'ordenes', label: 'Órdenes de trabajo', state: 'Órdenes con historial' },
  { id: 'expensas', label: 'Expensas', state: 'Expensas al día' },
  { id: 'reclamos', label: 'Reclamos', state: 'Reclamos con seguimiento' },
  { id: 'facturacion', label: 'Facturación', state: 'Comprobante emitido' },
  { id: 'reportes', label: 'Reportes', state: 'Reporte listo' },
  { id: 'whatsapp', label: 'Avisos por WhatsApp', state: 'Aviso enviado' },
  { id: 'integraciones', label: 'Integraciones', state: 'Herramientas conectadas' },
  { id: 'tienda', label: 'Tienda online', state: 'Pedido nuevo en la tienda' }
];

export function getModule(id: ModuleId): SystemModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}
