import type { Metadata } from 'next';
import { ContactSection } from '@/components/contact/contact-section';
import { PageBand } from '@/components/site/page-band';
import { openGraphBase } from '@/lib/metadata';

const title = 'Contacto · SDT';
const description =
  'Escribinos para tener más información y recibí la respuesta en tu email. Sistemas de gestión, webs y tiendas, integraciones, automatizaciones y cualquier otra solución a medida.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/contacto' },
  // Its own og:title/og:url, so a shared /contacto link doesn't read as the home.
  openGraph: { ...openGraphBase, title, description, url: '/contacto' }
};

/** The contact section as a page of its own, under a band; ?problema= prefills it here too. */
export default function ContactoPage() {
  return (
    <>
      <PageBand
        headingId="contacto-page-title"
        kicker="contacto"
        title="Contacto"
        intro="Escribinos para tener más información."
      />
      <ContactSection headingId="contacto-page-title" />
    </>
  );
}
