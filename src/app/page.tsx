import { HeroSection } from '@/components/hero/hero-section';
import { ProblemsSection } from '@/components/problems/problems-section';

// Section anchors of the home, in order. Later tasks fill each one.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemsSection />
      <section id="a-medida" />
      <section id="proceso" />
      <section id="rubros" />
      <section id="contacto" />
    </>
  );
}
