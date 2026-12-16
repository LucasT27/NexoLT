'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Database, MessagesSquare, Package, ShoppingBag, type LucideIcon } from 'lucide-react';
import { MODULE_ICONS } from '@/components/modules/module-icons';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { getModule } from '@/content/modules';
import { problemAreas, type ProblemArea } from '@/content/problem-areas';
import { getSolution, solutionPath } from '@/content/solutions';

const AREA_ICONS: Record<ProblemArea['id'], LucideIcon> = {
  datos: Database,
  stock: Package,
  ventas: ShoppingBag,
  comunicacion: MessagesSquare,
  tiempos: Clock
};

const PANEL_ID = 'problemas-panel';
const tabId = (id: string) => `problemas-tab-${id}`;

/**
 * "¿Te pasa algo de esto?": a compact board with the five most common areas
 * where problems show up. Picking one shows the problem and a possible
 * solution. Tabs with automatic activation and arrow-key navigation.
 */
export function ProblemsSection() {
  const [selectedId, setSelectedId] = useState<ProblemArea['id']>(problemAreas[0].id);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const area = problemAreas.find((a) => a.id === selectedId) ?? problemAreas[0];
  const solution = getSolution(area.solutionSlug);

  const select = (index: number) => {
    const next = problemAreas[(index + problemAreas.length) % problemAreas.length];
    setSelectedId(next.id);
    tabRefs.current[next.id]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? index + 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? problemAreas.length - 1
              : null;
    if (target === null) return;
    event.preventDefault();
    select(target);
  };

  return (
    <section id="problemas" className="problems section section--alt" aria-labelledby="problemas-title">
      <div className="shell">
        <SectionHeading id="problemas-title" title="¿Te pasa algo de esto?" intro="Elegí un tema y mirá una posible solución." />
        <Reveal>
          <div className="problems__board">
            <div className="problems__tabs on-dark" role="tablist" aria-label="Temas">
              {problemAreas.map((item, index) => {
                const Icon = AREA_ICONS[item.id];
                const selected = item.id === area.id;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      tabRefs.current[item.id] = node;
                    }}
                    type="button"
                    role="tab"
                    id={tabId(item.id)}
                    className="problems__tab"
                    aria-selected={selected}
                    aria-controls={PANEL_ID}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setSelectedId(item.id)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="problems__panel" role="tabpanel" id={PANEL_ID} aria-labelledby={tabId(area.id)} tabIndex={0}>
              <div className="problems__bar" aria-hidden="true">
                <span className="problems__dot" />
                <span className="problems__dot" />
                <span className="problems__dot" />
                <span className="problems__bar-label">sdt / {area.label.toLowerCase()}</span>
              </div>
              <div key={area.id} className="problems__body">
                <p className="problems__label">El problema</p>
                <p className="problems__problem">{area.problem}</p>
                <p className="problems__label">Una posible solución</p>
                <p className="problems__solution">{area.solution}</p>
                <ul className="problems__chips">
                  {area.modules.map((id) => {
                    const Icon = MODULE_ICONS[id];
                    return (
                      <li key={id} className="problems__chip">
                        <Icon size={16} aria-hidden="true" />
                        {getModule(id).label}
                      </li>
                    );
                  })}
                </ul>
                {solution ? (
                  <Link className="problems__link" href={solutionPath(solution.slug)}>
                    Ver {solution.title.toLowerCase()}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
