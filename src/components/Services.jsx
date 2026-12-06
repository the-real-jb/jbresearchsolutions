import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Bot, Shield, TestTube, Cloud, Zap } from 'lucide-react';
import ServiceCard from '@/components/ServiceCard';
import ServiceDetailModal from '@/components/ServiceDetailModal';
import { serviceDetailContent } from '@/content/serviceDetails';

const serviceDefinitions = [
  {
    slug: 'ai-in-sdlc',
    icon: Brain,
    title: 'AI in SDLC',
    description: 'Integrate artificial intelligence throughout your software development lifecycle to enhance productivity, code quality, and decision-making.',
    features: ['Code generation', 'Automated reviews', 'Predictive analytics', 'Smart documentation'],
    color: 'from-blue-500 to-cyan-500',
  },
  {
    slug: 'ai-agents',
    icon: Bot,
    title: 'AI Agents',
    description: 'Build intelligent agents that automate complex workflows, handle customer interactions, and streamline business processes.',
    features: ['Custom agent development', 'Multi-agent systems', 'Natural language processing', 'Workflow automation'],
    color: 'from-cyan-500 to-teal-500',
  },
  {
    slug: 'site-reliability',
    icon: Shield,
    title: 'Site Reliability Automation',
    description: 'Automate your site reliability engineering practices to ensure maximum uptime, performance, and rapid incident response.',
    features: ['Automated monitoring', 'Self-healing systems', 'Incident management', 'Performance optimization'],
    color: 'from-teal-500 to-green-500',
  },
  {
    slug: 'full-stack-testing',
    icon: TestTube,
    title: 'Full Stack Testing',
    description: 'Comprehensive testing solutions using k6 for performance testing and Cypress and Playwright for end-to-end automation testing.',
    features: ['Load testing with k6', 'E2E testing with Cypress & Playwright', 'API testing', 'CI/CD integration'],
    color: 'from-green-500 to-emerald-500',
  },
  {
    slug: 'aws-testing',
    icon: Cloud,
    title: 'AWS Testing',
    description: 'Specialized testing services for AWS infrastructure, ensuring your cloud resources are optimized, secure, and reliable.',
    features: ['Infrastructure testing', 'Security audits', 'Cost optimization', 'Compliance validation'],
    color: 'from-emerald-500 to-blue-500',
  },
  {
    slug: 'automation-strategy',
    icon: Zap,
    title: 'Automation Strategy',
    description: 'Develop comprehensive automation strategies tailored to your organization\'s needs and technical landscape.',
    features: ['Process analysis', 'Tool selection', 'Implementation roadmap', 'Team training'],
    color: 'from-purple-500 to-pink-500',
  },
];

const Services = () => {
  const [selectedService, setSelectedService] = useState(null);
  const services = serviceDefinitions.map((s) => ({
    ...s,
    detailContent: serviceDetailContent[s.slug] ?? null,
  }));

  const handleLearnMore = (service) => {
    setSelectedService(service);
  };

  const handleCloseModal = () => {
    setSelectedService(null);
  };

  return (
    <section id="services" className="py-20 relative section-offscreen">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Additional <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Services</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Need help beyond the starter engagements? These are the supporting capabilities I bring to a project.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <ServiceCard
              key={service.slug}
              service={service}
              index={index}
              onLearnMore={handleLearnMore}
            />
          ))}
        </div>
      </div>

      <ServiceDetailModal
        service={selectedService}
        open={!!selectedService}
        onOpenChange={(open) => !open && handleCloseModal()}
      />
    </section>
  );
};

export default Services;
