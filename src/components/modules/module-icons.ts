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
 *  (the simulator in section 02 and the builder in section 03). */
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
