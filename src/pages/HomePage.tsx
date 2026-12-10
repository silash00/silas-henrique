import Header from '../components/sections/Header';
import Hero from '../components/sections/Hero';
import MemphisMore from '../components/memphis/MemphisMore';
import MemphisContact from '../components/memphis/MemphisContact';
import SeoJsonLd from '../components/SeoJsonLd';

export default function HomePage() {
  return (
    <div id="top" className="min-h-dvh bg-paper text-ink">
      <SeoJsonLd />
      <Header />
      <main id="conteudo">
        <Hero />
        <MemphisMore />
        <MemphisContact />
      </main>
    </div>
  );
}
