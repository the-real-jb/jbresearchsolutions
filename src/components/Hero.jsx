import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
// import CosmicScaleWidget from '@/components/CosmicScaleWidget';
import HeroImage from './HeroImage';
const Hero = () => {

  /**
   * This was modified to imrpve performance by using a more efficient way to generate the particles.
   * The original code was:
   * const particles = useMemo(() =>
   *   [...Array(50)].map(() => ({
   *     left: `${Math.random() * 100}%`,
   *     top: `${Math.random() * 100}%`,
   *     duration: Math.random() * 3 + 2,
   *     delay: Math.random() * 2,
   *   })),
   * []);
   */


  const particles = useMemo(() => {
    const PARTICLE_COUNT = 50;
    const MIN_DURATION = 2;
    const DURATION_RANGE = 3;
    const MAX_DELAY = 2;
    return [...Array(PARTICLE_COUNT)].map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      duration: Math.random() * DURATION_RANGE + MIN_DURATION,
      delay: Math.random() * MAX_DELAY,
    }));
  }, []);



  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-slate-900 to-cyan-900/20" />

      <div className="absolute inset-0 overflow-hidden">
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
            style={{
              left: particle.left,
              top: particle.top,
            }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2"
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300">AI-Powered Solutions</span>
            </motion.div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Transform Your
              <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Development Lifecycle
              </span>
            </h1>

            <p className="text-xl text-gray-300 leading-relaxed">
              Expert consulting services in AI integration, automation, and testing.
              We help you build smarter, faster, and more reliable software systems.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={() => scrollToSection('services')}
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white group"
              >
                Explore Services
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                onClick={() => scrollToSection('contact')}
                size="lg"
                variant="outline"
                className="border-blue-500/50 text-blue-300 hover:bg-blue-500/10"
              >
                Get in Touch
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-[500px] w-full"
          >
            <HeroImage />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;