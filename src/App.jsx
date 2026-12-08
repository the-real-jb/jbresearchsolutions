import { useEffect } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import DetanglingProgress from '@/components/DetanglingProgress';
import ExplorerDemo from '@/components/ExplorerDemo';
import Offers from '@/components/Offers';
import WorkSample from '@/components/WorkSample';
import Services from '@/components/Services';
import About from '@/components/About';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';
import { MotionConfig } from 'framer-motion';

export default function App() {
  useEffect(() => {
    // Static case pages link back into sections rendered by React.
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-slate-900">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <DetanglingProgress />
        <ExplorerDemo />
        <WorkSample />
        <Offers />
        <Services />
        <About />
        <Contact />
      </main>
      <Footer />
      <Toaster />
    </MotionConfig>
  );
}
