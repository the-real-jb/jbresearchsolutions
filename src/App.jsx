import { useEffect } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Pipeline from '@/components/Pipeline';
import Tailoring from '@/components/Tailoring';
import PipelineRecord from '@/components/PipelineRecord';
import DetanglingProgress from '@/components/DetanglingProgress';
import ExplorerDemo from '@/components/ExplorerDemo';
import Offers from '@/components/Offers';
import WorkSample from '@/components/WorkSample';
import About from '@/components/About';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';
export default function App() {
  useEffect(() => {
    // Static case pages link back into sections rendered by React.
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, []);
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only journal-button skip-link">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <div className="journal-seam journal-chrome-shell" aria-hidden="true"><span>How it works</span></div>
        <Pipeline />
        <Tailoring />
        <PipelineRecord />
        <div className="journal-seam journal-chrome-shell" aria-hidden="true"><span>Work Portfolio</span></div>
        <WorkSample />
        <DetanglingProgress>
          <ExplorerDemo />
        </DetanglingProgress>
        <Offers />
        <About />
        <Contact />
      </main>
      <Footer />
      <Toaster />
    </>
  );
}
