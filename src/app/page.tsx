import { CustomBuilderSection } from '@/components/custom/custom-builder-section';
import { HeroSection } from '@/components/hero/hero-section';
import { ProblemsSection } from '@/components/problems/problems-section';

// Section anchors of the home, in order. Later tasks fill each one.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemsSection />
      <CustomBuilderSection />
      <section id="proceso" />
      <section id="rubros" />
      <section id="contacto" />
    </>
  );
}
