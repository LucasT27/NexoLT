import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/site/section-heading';
import { onePersonClose, socialLinks, whatsappHref, whatsappNumber } from '@/content/site';
import { ContactForm } from './contact-form';

type ContactSectionProps = {
  /** 1 on /contacto, where the section is the page; 2 inside the home. */
  titleLevel?: 1 | 2;
  /** wa.me link; null hides the block. Defaults to the owner's number, empty until provided. */
  whatsapp?: string | null;
};

/** Said after every link that opens a new tab. */
function NewTabNote() {
  return (
    <>
      {' '}
      <span className="visually-hidden">(se abre en una pestaña nueva)</span>
      <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
    </>
  );
}

/**
 * The home's contact section and the /contacto page: the form, WhatsApp
 * (only with a number) and the social profiles as the other ways in, and,
 * to close, who reads the inquiry.
 */
export function ContactSection({ titleLevel = 2, whatsapp = whatsappHref(whatsappNumber) }: ContactSectionProps) {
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
            {whatsapp ? (
              <div className="contact__block">
                <p className="group-label">WhatsApp</p>
                <a className="contact__link" href={whatsapp} target="_blank" rel="noopener noreferrer">
                  Escribir por WhatsApp
                  <NewTabNote />
                </a>
              </div>
            ) : null}
            <div className="contact__block">
              <p className="group-label" id="contacto-redes">
                Redes
              </p>
              <ul className="contact__social" aria-labelledby="contacto-redes">
                {socialLinks.map(([label, href]) => (
                  <li key={href}>
                    <a className="contact__link" href={href} target="_blank" rel="noopener noreferrer">
                      {label}
                      <NewTabNote />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <p className="contact__close">{onePersonClose}</p>
      </div>
    </section>
  );
}
