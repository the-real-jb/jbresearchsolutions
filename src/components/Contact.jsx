import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Send form data to backend API
      const apiUrl = import.meta.env.VITE_API_URL || 'https://api.jbresearchsolutions.com';
      const response = await fetch(`${apiUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          company: formData.company,
          message: formData.message
        })
      });

      const result = await response.json();

      if (result.success) {
        // Clear form on success
        setFormData({
          name: '',
          email: '',
          company: '',
          message: '',
        });

        toast({
          title: "Message Sent! 🚀",
          description: "Thanks for reaching out. We'll be in touch with you shortly.",
          variant: "default",
          className: "bg-slate-900 border-blue-500 text-white"
        });
      } else {
        throw new Error(result.message || 'Failed to send message');
      }

    } catch (error) {
      console.error('Email sending failed:', error);
      
      toast({
        title: "Error! 📧",
        description: "Failed to send message. Please try again or contact us directly at jb@jbresearchsolutions.com",
        variant: "destructive",
        className: "bg-red-900 border-red-500 text-white"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const contactInfo = [
    {
      icon: Mail,
      label: 'Email',
      value: 'jb@jbresearchsolutions.com',
      href: 'mailto:jb@jbresearchsolutions.com',
    },
    {
      icon: Phone,
      label: 'Phone',
      value: '+1 (864) 810-4039',
      href: 'tel:+18648104039',
    },
    {
      icon: MapPin,
      label: 'Location',
      value: 'Greenville, SC',
      href: null,
    },
  ];

  const inputClass =
    'peer w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-gray-500 ' +
    'transition-all ' +
    // Visible focus ring for keyboard users (doesn't affect mouse UX)
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-transparent ' +
    // :user-invalid fires only after the user has interacted and blurred — not on initial load
    '[&:user-invalid]:border-red-500 [&:user-invalid]:bg-red-950/20';

  return (
    <section id="contact" className="py-20 relative section-offscreen">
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
            Get in <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Touch</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Ready to transform your development process? Let's discuss how we can help you achieve your goals.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div>
              <h3 className="text-2xl font-bold mb-6 text-white">Contact Information</h3>
              <div className="space-y-6">
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start space-x-4"
                    >
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-400 mb-1">{info.label}</div>
                        {info.href ? (
                          <a
                            href={info.href}
                            className="text-white hover:text-blue-400 transition-colors"
                          >
                            {info.value}
                          </a>
                        ) : (
                          <div className="text-white">{info.value}</div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <img
                alt="Modern office building representing JB RESEARCH headquarters"
                className="rounded-2xl shadow-xl w-full"
                src="https://images.unsplash.com/photo-1631498539536-54cd61318e4d"
                width="600"
                height="400"
                loading="lazy"
                fetchPriority="low"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-cyan-500/10 rounded-2xl" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>

              {/* Name */}
              <div className="space-y-1">
                <label htmlFor="contact-name" className="block text-sm font-medium text-gray-300">
                  Name <span className="text-red-400" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  aria-required="true"
                  aria-describedby="name-error"
                  className={inputClass}
                  placeholder="Your name"
                />
                <p id="name-error" className="hidden text-sm text-red-400 peer-[&:user-invalid]:block">
                  Please enter your name.
                </p>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="contact-email" className="block text-sm font-medium text-gray-300">
                  Email <span className="text-red-400" aria-hidden="true">*</span>
                </label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  inputMode="email"
                  aria-required="true"
                  aria-describedby="email-hint email-error"
                  className={inputClass}
                  placeholder="your.email@example.com"
                />
                <span id="email-hint" className="block text-xs text-gray-500">Format: you@example.com</span>
                <p id="email-error" className="hidden text-sm text-red-400 peer-[&:user-invalid]:block">
                  Please enter a valid email address.
                </p>
              </div>

              {/* Company (optional) */}
              <div className="space-y-1">
                <label htmlFor="contact-company" className="block text-sm font-medium text-gray-300">
                  Company <span className="text-gray-500 text-xs font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  id="contact-company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  autoComplete="organization"
                  className={inputClass}
                  placeholder="Your company name"
                />
              </div>

              {/* Message */}
              <div className="space-y-1">
                <label htmlFor="contact-message" className="block text-sm font-medium text-gray-300">
                  Message <span className="text-red-400" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  aria-required="true"
                  aria-describedby="message-error"
                  className={inputClass + ' resize-none'}
                  placeholder="Tell us about your project..."
                />
                <p id="message-error" className="hidden text-sm text-red-400 peer-[&:user-invalid]:block">
                  Please include a message.
                </p>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white group disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
                {!isSubmitting && <Send className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;