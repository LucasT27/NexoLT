import { getModule, type ModuleId } from '@/content/modules';
import { MODULE_ICONS } from './module-icons';

/** A system module: icon, name and the one line of what it covers. */
export function ModuleCard({ id, headingLevel }: { id: ModuleId; headingLevel: 3 | 4 }) {
  const module = getModule(id);
  const Icon = MODULE_ICONS[id];
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <li className="module-card card">
      <span className="module-card__icon" aria-hidden="true">
        <Icon size={22} />
      </span>
      <Heading className="module-card__title">{module.label}</Heading>
      <p className="module-card__summary">{module.summary}</p>
    </li>
  );
}
