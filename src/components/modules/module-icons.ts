import {
  BellRing,
  CalendarClock,
  ChartColumn,
  ClipboardList,
  FileText,
  HandCoins,
  MessageSquareWarning,
  Package,
  Plug,
  Receipt,
  Store,
  Truck,
  Users,
  Wallet,
  type LucideIcon
} from 'lucide-react';
import type { ModuleId } from '@/content/modules';

/** One icon per system module, shared by every mockup that lists modules
 *  (the home's examples grid and the solution pages). */
export const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  stock: Package,
  ventas: Receipt,
  caja: Wallet,
  clientes: Users,
  compras: Truck,
  turnos: CalendarClock,
  ordenes: ClipboardList,
  cobros: HandCoins,
  reclamos: MessageSquareWarning,
  facturacion: FileText,
  reportes: ChartColumn,
  avisos: BellRing,
  integraciones: Plug,
  tienda: Store
};
