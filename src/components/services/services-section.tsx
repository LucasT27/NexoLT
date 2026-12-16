import { ModuleCard } from '@/components/modules/module-card';
import { ProcessSteps } from '@/components/process/process-steps';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { modules } from '@/content/modules';
import { solutions } from '@/content/solutions';
import { ServiceCard } from './service-card';

/**
 * The home's services: the four solutions as photo cards, what can be
 * built (every module), and how the work goes. The process block keeps the
 * #proceso anchor, which /implementacion redirects to.
 */
export function ServicesSection() {
  return (
    <section id="servicios" className="services section section--alt" aria-labelledby="servicios-title">
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="servicios-title"
            title="Servicios"
            intro="Sistemas de gestión, integraciones, webs y automatizaciones, armados según cómo trabaja tu negocio."
          />
          <ul className="services__cards">
            {solutions.map((solution) => (
              <ServiceCard key={solution.slug} solution={solution} />
            ))}
          </ul>
        </Reveal>
        <Reveal className="services__block">
          <h3 className="services__block-title">Qué se puede armar</h3>
          <ul className="module-grid">
            {modules.map((m) => (
              <ModuleCard key={m.id} id={m.id} headingLevel={4} />
            ))}
          </ul>
        </Reveal>
        <Reveal className="services__block">
          <div id="proceso">
            <h3 className="services__block-title">Cómo se trabaja</h3>
            <ProcessSteps />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
