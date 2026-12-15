import type { Metadata } from 'next';
import { ContactSection } from '@/components/contact/contact-section';

export const metadata: Metadata = {
  title: 'Contacto · NexoLT',
  description:
    'Contá qué se traba en tu negocio y recibí la respuesta en tu email. Sistemas de gestión, automatizaciones, integraciones y webs a medida.',
  alternates: { canonical: '/contacto' }
};

/** The contact section as a page of its own; ?problema= prefills it here too. */
export default function ContactoPage() {
  return <ContactSection titleLevel={1} />;
}
