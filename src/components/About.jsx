import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, Target, TrendingUp, Brain, Bot, Shield, TestTube, Cloud, Zap } from 'lucide-react';

const About = () => {
  const stats = [
    { icon: Award, label: 'Years of hands-on experience', value: '10+' },
    { icon: Users, label: 'Clients across industries', value: '50+' },
    { icon: Target, label: 'Projects delivered', value: '200+' },
    { icon: TrendingUp, label: 'Client satisfaction rate', value: '98%' },
  ];

  const capabilityIcons = [
    { icon: Brain, color: 'from-blue-500 to-cyan-500' },
    { icon: Bot, color: 'from-cyan-500 to-teal-500' },
    { icon: Shield, color: 'from-teal-500 to-green-500' },
    { icon: TestTube, color: 'from-green-500 to-emerald-500' },
    { icon: Cloud, color: 'from-emerald-500 to-blue-500' },
    { icon: Zap, color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <section id="about" className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-900/10 to-slate-900" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              About <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">JB RESEARCH</span>
            </h2>
            <p className="text-lg text-gray-300 mb-6 leading-relaxed">
              JB Research Solutions is a Greenville, SC-based AI and automation consulting firm built by
              practitioners, not theorists. We've spent 10+ years embedded inside engineering teams,
              shipping code, writing tests, and untangling automation debt, so we know what actually works
              in production, not just on a slide deck.
            </p>
            <p className="text-lg text-gray-300 leading-relaxed">
              We work with organizations that are serious about modernizing how they build software.
              Whether that means weaving AI into your SDLC, standing up intelligent agents, hardening
              your AWS infrastructure, or building a testing strategy that doesn't fall apart under
              pressure, we come in, do the work, and make sure your team can own it after we're gone.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="relative rounded-2xl shadow-2xl overflow-hidden border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm aspect-[4/3]">
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(56,189,248,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.15) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-transparent to-cyan-500/10" aria-hidden="true" />

              <div className="relative h-full w-full grid grid-cols-3 grid-rows-2 gap-4 p-6">
                {capabilityIcons.map(({ icon: Icon, color }, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08, duration: 0.4 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="flex items-center justify-center rounded-xl bg-slate-800/70 border border-slate-700/60 backdrop-blur-sm"
                  >
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 text-center"
                  >
                    <Icon className="w-8 h-8 mx-auto mb-3 text-blue-400" />
                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-1">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-400">{stat.label}</div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;