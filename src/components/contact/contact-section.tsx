import { ArrowUpRight, Briefcase, Camera, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { onePersonClose, socialLinks, whatsappHref, whatsappNumber } from '@/content/site';
import { ContactForm } from './contact-form';

type ContactSectionProps = {
  /** Id of the page's own h1 (on /contacto). Without it the section titles itself with an h2. */
  headingId?: string;
  /** wa.me link; null hides the channel. Defaults to the owner's number, empty until provided. */
  whatsapp?: string | null;
};

const socialIcons = { LinkedIn: Briefcase, Instagram: Camera } as const;

type ChannelProps = { icon: ReactNode; title: string; href: string; children: ReactNode };

/** One way in: icon, name and a link that opens a new tab. */
function Channel({ icon, title, href, children }: ChannelProps) {
  return (
    <li className="contact__channel">
      <span className="contact__channel-icon" aria-hidden="true">
        {icon}
      </span>
      <p className="contact__channel-title">{title}</p>
      <a className="contact__link" href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </a>
    </li>
  );
}

/**
 * The home's contact section and the /contacto page: the real channels
 * (WhatsApp only with a number), the form and, to close, who reads the
 * inquiry.
 */
export function ContactSection({ headingId, whatsapp = whatsappHref(whatsappNumber) }: ContactSectionProps) {
  const labelId = headingId ?? 'contacto-title';
  return (
    <section id="contacto" className="contact section section--alt" aria-labelledby={labelId}>
      <div className="shell">
        {headingId ? null : (
          <SectionHeading
            id={labelId}
            title="Contá qué se traba en tu negocio"
            intro="Alcanza con contar cómo trabajás hoy: no hace falta tener todo definido. La respuesta llega a tu email."
          />
        )}
        <ul className="contact__channels">
          {whatsapp ? (
            <Channel icon={<MessageCircle size={28} strokeWidth={1.5} />} title="WhatsApp" href={whatsapp}>
              Escribir por WhatsApp
              {' '}
              <span className="visually-hidden">(se abre en una pestaña nueva)</span>
            </Channel>
          ) : null}
          {socialLinks.map(([label, href]) => {
            const Icon = socialIcons[label];
            return (
              <Channel key={href} icon={<Icon size={28} strokeWidth={1.5} />} title={label} href={href}>
                Ver perfil
                {' '}
                <span className="visually-hidden">de {label} (se abre en una pestaña nueva)</span>
              </Channel>
            );
          })}
        </ul>
        <Reveal>
          <ContactForm />
        </Reveal>
        <p className="contact__close">{onePersonClose}</p>
      </div>
    </section>
  );
}
