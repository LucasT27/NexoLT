import type { Metadata } from 'next';
import { AboutSection } from '@/components/about/about-section';
import { ClientsSection } from '@/components/clients/clients-section';
import { ContactSection } from '@/components/contact/contact-section';
import { HeroSection } from '@/components/hero/hero-section';
import { ProblemsSection } from '@/components/problems/problems-section';
import { ServicesSection } from '@/components/services/services-section';
import { publishedClients } from '@/content/clients';

// Mail links add ?problema=, ?origen= and utm_* to the home: the canonical
// keeps every variant counted as the one page.
export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

// The home sections, in order. The client logos render nothing until the
// owner publishes a client. Projects live on /proyectos.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemsSection />
      <AboutSection />
      <ServicesSection />
      <ClientsSection clients={publishedClients()} />
      <ContactSection />
    </>
  );
}
