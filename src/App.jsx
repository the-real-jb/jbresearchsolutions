import { useEffect } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ConceptDemo from '@/components/ConceptDemo';
import Offers from '@/components/Offers';
import PortfolioTeaser from '@/components/PortfolioTeaser';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';

export default function App() {
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, []);
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only journal-button skip-link">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <div className="journal-seam journal-chrome-shell home-seam" aria-hidden="true"><span><strong>Demo</strong> See one change move through</span></div>
        <ConceptDemo />
        <Offers />
        <PortfolioTeaser />
        <Contact />
      </main>
      <Footer />
      <Toaster />
    </>
  );
}
