import React from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Services from '@/components/Services';
import About from '@/components/About';
import CallToActions from '@/components/CallToActions';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';

function App() {
  return (
    <>
      <Helmet>
        <title>JB RESEARCH - AI & Automation Consulting Services</title>
        <meta name="description" content="Expert consulting services in AI integration, SDLC automation, AI agents, site reliability automation, full stack testing with k6 and Playwright, and AWS testing solutions." />
      </Helmet>
      <div className="min-h-screen">
        <Header />
        <Hero />
        <Services />
        <About />
        <CallToActions />
        <Contact />
        <Footer />
        <Toaster />
      </div>
    </>
  );
}

export default App;
