import { ProjectShowcase } from '@/components/portfolio/project-showcase';
import type { Project } from '@/content/projects';
import { heroHeadline, onePersonLine } from '@/content/site';
import { HeroChips } from './hero-chips';
import { HeroStage } from './hero-stage';

/**
 * Home hero. A server component: the headline is plain server HTML, so it
 * paints first and stays the LCP element. Only the chips and the diagram
 * slot are client islands, and both read the shared problem state.
 *
 * With a published project the device frames take the diagram's place and
 * the chips go: they only drive the diagram. The showcase already is a
 * <figure>, so the stage wrapper is a div.
 */
export function HeroSection({ featured }: { featured: Project | null }) {
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className={featured ? 'hero__inner hero__inner--project shell' : 'hero__inner shell'}>
        <div className="hero__copy">
          {/* One sentence per span, joined by a real space: the text reads as
              the exact headline, and each sentence starts its own line (see
              .hero__title-line). "un solo sistema." starts a line too. */}
          <h1 id="hero-title" className="hero__title">
            <span className="hero__title-line">{heroHeadline.first}</span>{' '}
            <span className="hero__title-line">
              {heroHeadline.secondLead} <span className="hero__title-end">{heroHeadline.secondEnd}</span>
            </span>
          </h1>
          <p className="hero__intro">
            Se arma según cómo trabajás y se conecta con lo que ya usás, como WhatsApp o MercadoLibre. Nada enlatado.
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#contacto">
              Contá tu problema
            </a>
            <a className="btn btn--ghost" href="#problemas">
              Ver cómo se resuelve
            </a>
          </div>
          <p className="hero__promise">{onePersonLine}</p>
        </div>
        {featured ? (
          <div className="hero-stage hero-stage--project">
            <ProjectShowcase project={featured} variant="hero" />
          </div>
        ) : (
          <>
            {/* Diagram before chips: from 1024px the chips run under the
                diagram, so this is also their reading order there. Phones
                hide the chips (the simulator, after the services, does the choosing). */}
            <HeroStage />
            <HeroChips />
          </>
        )}
      </div>
    </section>
  );
}
