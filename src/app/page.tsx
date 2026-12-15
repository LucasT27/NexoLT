import type { Metadata } from 'next';
import { ContactSection } from '@/components/contact/contact-section';
import { HeroSection } from '@/components/hero/hero-section';
import { PortfolioSection } from '@/components/portfolio/portfolio-section';
import { ProblemsSection } from '@/components/problems/problems-section';
import { ProcessSection } from '@/components/process/process-section';
import { featuredProject, publishedProjects } from '@/content/projects';

// Mail links add ?problema=, ?origen= and utm_* to the home: the canonical
// keeps every variant counted as the one page.
export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

// The home sections, in order. The portfolio renders nothing until a
// project is published.
export default function HomePage() {
  return (
    <>
      <HeroSection featured={featuredProject()} />
      <PortfolioSection
        projects={publishedProjects()}
        title="Proyectos"
        intro="Trabajos entregados, con el permiso de cada cliente."
      />
      <ProblemsSection />
      <ProcessSection />
      <ContactSection />
    </>
  );
}
