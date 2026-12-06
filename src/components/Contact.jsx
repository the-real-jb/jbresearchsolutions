import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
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

      if (response.ok && result.success) {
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

  const inputClass = 'peer journal-input';

  return (
    <section id="contact" className="journal-section contact-section" aria-labelledby="contact-title">
      <div className="journal-shell contact-layout">
        <div>
          <p className="kicker">04 / Contact</p>
          <h2 id="contact-title">Let’s talk about your next release.</h2>
          <p className="contact-deck">A short note is enough. Tell me what you’re shipping, which parts worry you, and when you need an answer. We can agree on scope before you send any sensitive material.</p>
          <dl className="contact-methods">
            {contactInfo.map(({ icon: Icon, label, value, href }) => (
              <div key={label}>
                <dt><Icon size={18} aria-hidden="true" /> {label}</dt>
                <dd>{href ? <a href={href}>{value}</a> : value}</dd>
              </div>
            ))}
          </dl>
        </div>
      <form onSubmit={handleSubmit} className="journal-form space-y-4">

        {/* Name */}
        <div className="space-y-1">
          <label htmlFor="contact-name" className="block text-sm font-medium ">
            Name <span className="contact-error" aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            id="contact-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            autoComplete="name"
            maxLength={100}
            aria-required="true"
            aria-describedby="name-error"
            className={inputClass}
            placeholder="Your name"
          />
          <p id="name-error" className="hidden text-sm contact-error peer-[&:user-invalid]:block">
            Please enter your name.
          </p>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label htmlFor="contact-email" className="block text-sm font-medium ">
            Email <span className="contact-error" aria-hidden="true">*</span>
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
            maxLength={254}
            aria-required="true"
            aria-describedby="email-hint email-error"
            className={inputClass}
            placeholder="your.email@example.com"
          />
          <span id="email-hint" className="block text-xs contact-hint">Format: you@example.com</span>
          <p id="email-error" className="hidden text-sm contact-error peer-[&:user-invalid]:block">
            Please enter a valid email address.
          </p>
        </div>

        {/* Company (optional) */}
        <div className="space-y-1">
          <label htmlFor="contact-company" className="block text-sm font-medium ">
            Company <span className="contact-hint text-xs font-normal">(optional)</span>
          </label>
          <input
            type="text"
            id="contact-company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            autoComplete="organization"
            maxLength={200}
            className={inputClass}
            placeholder="Your company name"
          />
        </div>

        {/* Message */}
        <div className="space-y-1">
          <label htmlFor="contact-message" className="block text-sm font-medium ">
            Message <span className="contact-error" aria-hidden="true">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            maxLength={5000}
            value={formData.message}
            onChange={handleChange}
            required
            rows={5}
            aria-required="true"
            aria-describedby="message-error"
            className={inputClass}
            placeholder="Tell me about your project…"
          />
          <p id="message-error" className="hidden text-sm contact-error peer-[&:user-invalid]:block">
            Please include a message.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="journal-button w-full group disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Sending...' : 'Send Message'}
          {!isSubmitting && <Send className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />}
        </button>
        <p id="contact-privacy" className="text-sm leading-relaxed">
          The form sends your contact details and message by email through Resend so I can respond to your inquiry.
          Please don’t include passwords, credentials, or confidential files.
        </p>
      </form>
      </div>
    </section>
  );
};

export default Contact;