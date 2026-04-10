import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Hero from '@/components/Hero';
import Services from '@/components/Services';
import About from '@/components/About';
import CallToActions from '@/components/CallToActions';
import Contact from '@/components/Contact';

const HomePage = () => {
  const { hash } = useLocation();

  // When navigating from another route with a hash (e.g. /#contact), scroll
  // to the matching section once the home page has mounted.
  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  return (
    <>
      <Helmet>
        <title>JB Research Solutions | AI & Automation Consulting, Greenville, SC</title>
        <meta
          name="description"
          content="JB Research Solutions helps engineering teams integrate AI into their SDLC, build intelligent agents, and automate testing. Expert consulting in k6, Cypress, AWS, and SRE, based in Greenville, SC."
        />
        <link rel="canonical" href="https://jbresearchsolutions.com" />

        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://jbresearchsolutions.com" />
        <meta property="og:site_name" content="JB Research Solutions" />
        <meta property="og:title" content="JB Research Solutions | AI & Automation Consulting" />
        <meta
          property="og:description"
          content="AI integration, agent development, and full-stack testing consulting for teams that ship. Based in Greenville, SC."
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="JB Research Solutions | AI & Automation Consulting" />
        <meta
          name="twitter:description"
          content="AI integration, agent development, and full-stack testing consulting for teams that ship. Based in Greenville, SC."
        />
      </Helmet>
      <Hero />
      <Services />
      <About />
      <CallToActions />
      <Contact />
    </>
  );
};

export default HomePage;
