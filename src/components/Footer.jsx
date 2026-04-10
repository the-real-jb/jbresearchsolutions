import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github, Linkedin, Twitter } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: Github, href: '#', label: 'GitHub' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
    { icon: Twitter, href: '#', label: 'Twitter' },
  ];

  const footerLinks = [
    {
      title: 'Services',
      links: [
        { label: 'AI in SDLC', href: '/#services' },
        { label: 'AI Agents', href: '/#services' },
        { label: 'Site Reliability', href: '/#services' },
        { label: 'Testing Solutions', href: '/#services' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/#about' },
        { label: 'Contact', href: '/#contact' },
        { label: 'Blog', to: '/blog' },
        { label: 'Careers', comingSoon: true },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Case Studies', comingSoon: true },
        { label: 'Documentation', comingSoon: true },
        { label: 'Whitepapers', comingSoon: true },
        { label: 'Support', comingSoon: true },
      ],
    },
  ];

  return (
    <footer className="relative bg-slate-900 border-t border-slate-800">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-4"
            >
              JB RESEARCH
            </motion.div>
            <p className="text-gray-400 mb-4">
              Transforming development through AI and automation excellence.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={index}
                    href={social.href}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-gradient-to-br hover:from-blue-500 hover:to-cyan-500 flex items-center justify-center transition-all"
                    aria-label={social.label}
                  >
                    <Icon className="w-5 h-5 text-gray-400 hover:text-white transition-colors" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {footerLinks.map((section, index) => (
            <div key={index}>
              <span className="text-white font-semibold mb-4 block">{section.title}</span>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => {
                  if (link.comingSoon) {
                    return (
                      <li key={linkIndex}>
                        <span className="text-gray-500/60 cursor-default">
                          {link.label} <span className="text-xs">(Coming Soon)</span>
                        </span>
                      </li>
                    );
                  }
                  if (link.to) {
                    return (
                      <li key={linkIndex}>
                        <Link
                          to={link.to}
                          className="text-gray-400 hover:text-blue-400 transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={linkIndex}>
                      <a
                        href={link.href}
                        className="text-gray-400 hover:text-blue-400 transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © {currentYear} JB RESEARCH. All rights reserved.
            </p>
            <div className="flex space-x-6">
              <a href="#" className="text-gray-400 hover:text-blue-400 text-sm transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 text-sm transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 text-sm transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;