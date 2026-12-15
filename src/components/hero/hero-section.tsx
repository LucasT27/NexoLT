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
          <h1 id="hero-title" className="hero__title">
            Del desorden a un sistema hecho a tu medida.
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
        <HeroChips />
        <HeroStage />
      </div>
    </section>
  );
}
