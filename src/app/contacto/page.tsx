import type { Metadata } from 'next';
import { ContactSection } from '@/components/contact/contact-section';
import { openGraphBase } from '@/lib/metadata';

const title = 'Contacto · NexoLT';
const description =
  'Contá qué se traba en tu negocio y recibí la respuesta en tu email. Sistemas de gestión, automatizaciones, integraciones y webs a medida.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/contacto' },
  // Its own og:title/og:url, so a shared /contacto link doesn't read as the home.
  openGraph: { ...openGraphBase, title, description, url: '/contacto' }
};

/** The contact section as a page of its own; ?problema= prefills it here too. */
export default function ContactoPage() {
  return <ContactSection titleLevel={1} />;
}
