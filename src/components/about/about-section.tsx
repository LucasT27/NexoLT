import { Layers, PencilRuler, Plug } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { aboutLead, aboutPoints, aboutText } from '@/content/site';

const pointIcons = [PencilRuler, Plug, Layers] as const;

/** "Qué hace SDT": one lead, one paragraph and three short points. */
export function AboutSection() {
  return (
    <section id="que-hace" className="about section" aria-labelledby="que-hace-title">
      <div className="shell">
        <SectionHeading id="que-hace-title" title="Qué hace SDT" />
        <Reveal>
          <h3 className="about__lead">
            {aboutLead.start} <span className="about__accent">{aboutLead.accent}</span>
          </h3>
          <p className="about__text">{aboutText}</p>
          <ul className="about__points">
            {aboutPoints.map((point, index) => {
              const Icon = pointIcons[index];
              return (
                <li key={point} className="about__point">
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  {point}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
