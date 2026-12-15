'use client';

import { useId } from 'react';
import { modules, type ModuleId } from '@/content/modules';

export type ModuleTogglesProps = {
  active: ModuleId[];
  onToggle: (id: ModuleId) => void;
  /** Id of the mockup the toggles assemble, for aria-controls. */
  controls?: string;
};

/**
 * One on/off button per module of the catalog (aria-pressed), drawn as a
 * small switch: the knob slides over and lights up when the module is on,
 * so the state never rests on color alone. A grid from 768px; on phones a
 * two-row strip that scrolls sideways inside its own box.
 */
export function ModuleToggles({ active, onToggle, controls }: ModuleTogglesProps) {
  const labelId = useId();

  return (
    <div className="module-toggles">
      <p id={labelId} className="module-toggles__label">
        Elegí los módulos
      </p>
      <div className="module-toggles__list" role="group" aria-labelledby={labelId}>
        {modules.map((module) => (
          <button
            key={module.id}
            type="button"
            className="module-toggle"
            aria-pressed={active.includes(module.id)}
            aria-controls={controls}
            onClick={() => onToggle(module.id)}
          >
            <span className="module-toggle__label">{module.label}</span>
            <span className="switch" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
