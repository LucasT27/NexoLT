import type { Metadata } from 'next';
import { AboutSection } from '@/components/about/about-section';
import { ContactSection } from '@/components/contact/contact-section';
import { HeroSection } from '@/components/hero/hero-section';
import { ProblemsSection } from '@/components/problems/problems-section';
import { ServicesSection } from '@/components/services/services-section';

// Mail links add ?problema=, ?origen= and utm_* to the home: the canonical
// keeps every variant counted as the one page.
export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

// The home sections, in order. Projects and the clients' logos live on
// /proyectos.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemsSection />
      <AboutSection />
      <ServicesSection />
      <ContactSection />
    </>
  );
}
