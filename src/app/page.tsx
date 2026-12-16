import type { Metadata } from 'next';
import { AboutSection } from '@/components/about/about-section';
import { ClientsSection } from '@/components/clients/clients-section';
import { ContactSection } from '@/components/contact/contact-section';
import { HeroSection } from '@/components/hero/hero-section';
import { PortfolioSection } from '@/components/portfolio/portfolio-section';
import { ProblemsSection } from '@/components/problems/problems-section';
import { ProcessSection } from '@/components/process/process-section';
import { ServicesSection } from '@/components/services/services-section';
import { publishedClients } from '@/content/clients';
import { publishedProjects } from '@/content/projects';

// Mail links add ?problema=, ?origen= and utm_* to the home: the canonical
// keeps every variant counted as the one page.
export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

// The home sections, in order. The portfolio and the client logos render
// nothing until the owner publishes a project or a client.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <PortfolioSection
        projects={publishedProjects()}
        title="Proyectos"
        intro="Trabajos entregados, con el permiso de cada cliente."
      />
      <ProblemsSection />
      <ProcessSection />
      <ClientsSection clients={publishedClients()} />
      <ContactSection />
    </>
  );
}
