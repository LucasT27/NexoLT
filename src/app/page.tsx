import { HeroSection } from '@/components/hero/hero-section';

// Section anchors of the home, in order. Later tasks fill each one.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <section id="problemas" />
      <section id="a-medida" />
      <section id="proceso" />
      <section id="rubros" />
      <section id="contacto" />
    </>
  );
}
