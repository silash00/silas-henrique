import Header from '../components/sections/Header';
import Hero from '../components/sections/Hero';
import Services from '../components/sections/Services';
import Works from '../components/sections/Works';
import Process from '../components/sections/Process';
import Contact from '../components/sections/Contact';
import Footer from '../components/sections/Footer';
import SeoJsonLd from '../components/SeoJsonLd';

export default function HomePage() {
  return (
    <div id="top" className="min-h-dvh bg-paper text-ink">
      <SeoJsonLd />
      <Header />
      <main id="conteudo">
        <Hero />
        <Services />
        <Works />
        <Process />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
