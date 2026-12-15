import type { Metadata } from 'next';
import { ContactSection } from '@/components/contact/contact-section';
import { CustomBuilderSection } from '@/components/custom/custom-builder-section';
import { HeroSection } from '@/components/hero/hero-section';
import { ProblemsSection } from '@/components/problems/problems-section';
import { ProcessSection } from '@/components/process/process-section';
import { RubrosSection } from '@/components/rubros/rubros-section';

// Mail links add ?problema=, ?origen= and utm_* to the home: the canonical
// keeps every variant counted as the one page.
export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

// The home sections, in order.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemsSection />
      <CustomBuilderSection />
      <ProcessSection />
      <RubrosSection />
      <ContactSection />
    </>
  );
}
