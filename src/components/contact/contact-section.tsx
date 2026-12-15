import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/site/section-heading';
import { socialLinks } from '@/content/site';
import { ContactForm } from './contact-form';

type ContactSectionProps = {
  /** 1 on /contacto, where the section is the page; 2 inside the home. */
  titleLevel?: 1 | 2;
};

/**
 * Section 06 and the /contacto page: the form, who reads it, and the
 * social profiles as the other way in.
 */
export function ContactSection({ titleLevel = 2 }: ContactSectionProps) {
  return (
    <section id="contacto" className="contact" aria-labelledby="contacto-title">
      <div className="shell">
        <SectionHeading
          id="contacto-title"
          level={titleLevel}
          title="Contá qué se traba en tu negocio"
          intro="Alcanza con contar cómo trabajás hoy: no hace falta tener todo definido. La respuesta llega a tu email."
        />
        <div className="contact__layout">
          <ContactForm />
          <div className="contact__aside">
            <div className="contact__block">
              <p className="group-label">Respuesta</p>
              <p className="contact__text">
                Tu consulta la lee y la responde la misma persona que después diseña y construye la solución.
              </p>
            </div>
            <div className="contact__block">
              <p className="group-label" id="contacto-redes">
                Redes
              </p>
              <ul className="contact__social" aria-labelledby="contacto-redes">
                {socialLinks.map(([label, href]) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {label}{' '}
                      <span className="visually-hidden">(se abre en una pestaña nueva)</span>
                      <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
