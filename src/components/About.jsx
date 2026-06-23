import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, Target, TrendingUp } from 'lucide-react';

const About = () => {
  const stats = [
    { icon: Award, label: 'Years Experience', value: '10+' },
    // { icon: Users, label: 'Clients Served', value: '10+' },
    { icon: Target, label: 'Projects Completed', value: '50+' },
    { icon: TrendingUp, label: 'Success Rate', value: '100%' },
  ];

  return (
    <section id="about" className="py-20 relative overflow-hidden section-offscreen">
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
              We are a specialized consulting firm focused on bringing cutting-edge AI and automation
              technologies to modern software development practices. Our mission is to help organizations
              transform their development lifecycle through intelligent automation and robust testing strategies.
            </p>
            <p className="text-lg text-gray-300 mb-6 leading-relaxed">
              With deep expertise in AI integration, agent development, site reliability engineering,
              and comprehensive testing frameworks, we deliver solutions that drive efficiency,
              reliability, and innovation.
            </p>
            <p className="text-lg text-gray-300 leading-relaxed">
              Our team combines technical excellence with practical experience to ensure your
              automation initiatives deliver measurable business value.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="relative">
              <img
                alt="Team collaboration on AI and automation projects"
                className="rounded-2xl shadow-2xl w-full"
                src="https://images.unsplash.com/photo-1684369175809-f9642140a1bd"
                width="600"
                height="400"
                loading="lazy"
                fetchPriority="low"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-cyan-500/10 rounded-2xl" />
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