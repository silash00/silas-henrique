import Header from '../components/sections/Header';
import Hero from '../components/sections/Hero';
import Services from '../components/sections/Services';
import Works from '../components/sections/Works';
import About from '../components/sections/About';
import Process from '../components/sections/Process';
import Contact from '../components/sections/Contact';
import Footer from '../components/sections/Footer';
import SeoJsonLd from '../components/SeoJsonLd';
import LocaleSuggestion from '../components/LocaleSuggestion';
import BlueprintGuides from '../components/BlueprintGuides';
import ScrollRuler from '../components/ScrollRuler';
import { useAwayTitle } from '../hooks/useAwayTitle';

export default function HomePage() {
  useAwayTitle();

  return (
    <div id="top" className="min-h-dvh bg-paper text-ink">
      <SeoJsonLd />
      <BlueprintGuides />
      <ScrollRuler />
      <Header />
      <main id="conteudo">
        <Hero />
        <Services />
        <Works />
        <About />
        <Process />
        <Contact />
      </main>
      <Footer />
      <LocaleSuggestion />
    </div>
  );
}
