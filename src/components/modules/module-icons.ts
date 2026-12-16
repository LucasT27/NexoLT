import {
  Building2,
  CalendarClock,
  ChartColumn,
  ClipboardList,
  FileText,
  IdCard,
  MessageCircle,
  MessageSquareWarning,
  Package,
  Plug,
  Receipt,
  Store,
  Users,
  Wallet,
  type LucideIcon
} from 'lucide-react';
import type { ModuleId } from '@/content/modules';

/** One icon per system module, shared by every mockup that lists modules
 *  (the simulator mockup and the solution pages). */
export const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  stock: Package,
  ventas: Receipt,
  caja: Wallet,
  clientes: Users,
  socios: IdCard,
  turnos: CalendarClock,
  ordenes: ClipboardList,
  expensas: Building2,
  reclamos: MessageSquareWarning,
  facturacion: FileText,
  reportes: ChartColumn,
  whatsapp: MessageCircle,
  integraciones: Plug,
  tienda: Store
};
