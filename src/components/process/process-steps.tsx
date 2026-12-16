import { ChevronRight, CodeXml, LifeBuoy, PenTool, Search, type LucideIcon } from 'lucide-react';
import { processSteps } from '@/content/site';

const STEP_ICONS: readonly LucideIcon[] = [Search, PenTool, CodeXml, LifeBuoy];

/** The four steps, in order, numbered. From 1024px an arrow sits in each gap. */
export function ProcessSteps() {
  return (
    <ol className="steps">
      {processSteps.map((step, index) => {
        const Icon = STEP_ICONS[index];
        return (
          <li key={step.title} className="step card">
            <span className="step__number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="step__icon" aria-hidden="true">
              <Icon size={20} />
            </span>
            <h4 className="step__title">{step.title}</h4>
            <p className="step__text">{step.text}</p>
            {index < processSteps.length - 1 ? <ChevronRight className="step__arrow" size={24} aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  );
}
