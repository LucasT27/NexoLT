import { ArrowDown } from 'lucide-react';
import { HeroChips } from './hero-chips';
import { HeroStage } from './hero-stage';

/**
 * Home hero. A server component: the headline is plain server HTML, so it
 * paints first and stays the LCP element. Only the chips and the diagram
 * slot are client islands, and both read the shared problem state.
 */
export function HeroSection() {
  return (
    <section id="inicio" className="hero tech-grid" aria-labelledby="hero-title">
      <div className="hero__inner shell">
        <div className="hero__copy">
          {/* One sentence per span, joined by a real space: the text reads as
              the exact headline, and each sentence starts its own line (see
              .hero__title-line). "un solo sistema." starts a line too. */}
          <h1 id="hero-title" className="hero__title">
            <span className="hero__title-line">Dejá las planillas.</span>{' '}
            <span className="hero__title-line">
              Tu negocio en <span className="hero__title-end">un solo sistema.</span>
            </span>
          </h1>
          <p className="hero__intro">
            Sistemas de gestión, automatizaciones, integraciones y webs diseñados para cómo trabaja tu negocio y
            conectados con lo que ya usás. Nada enlatado.
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#contacto">
              Contá tu problema
            </a>
            <a className="btn btn--ghost" href="#problemas">
              Ver cómo se resuelve
              <ArrowDown size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
        {/* Diagram before chips: phones show it right under the actions,
            so a chip tapped below it changes something still in view. */}
        <HeroStage />
        <HeroChips />
      </div>
    </section>
  );
}
