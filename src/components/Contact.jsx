import React, { useEffect, useRef, useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { contactEmail } from '@/content/contact';
import { trackEvent } from '@/lib/analytics';

const CONTACT_MESSAGE_MAX_LENGTH = 5000;

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const analyticsNotice = useRef(null);
  useEffect(() => {
    const revealPrivacy = () => {
      if (window.location.hash === '#contact-privacy') analyticsNotice.current.open = true;
    };
    revealPrivacy();
    window.addEventListener('hashchange', revealPrivacy);
    return () => window.removeEventListener('hashchange', revealPrivacy);
  }, []);

  // An offer CTA names the engagement it came from so the visitor does not
  // have to retype it. A later offer switches an earlier prefill, but text
  // the visitor typed or edited is never overwritten.
  const prefilled = useRef('');
  useEffect(() => {
    const onOfferInquiry = event => {
      const draft = `I'm asking about the ${event.detail} offer. `.slice(0, CONTACT_MESSAGE_MAX_LENGTH);
      setFormData(current => {
        if (current.message !== '' && current.message !== prefilled.current) return current;
        prefilled.current = draft;
        return { ...current, message: draft };
      });
    };
    window.addEventListener('jbr:offer-inquiry', onOfferInquiry);
    return () => window.removeEventListener('jbr:offer-inquiry', onOfferInquiry);
  }, []);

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
        trackEvent('Contact', 'Success');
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
          variant: "default"
        });
      } else {
        throw new Error(result.message || 'Failed to send message');
      }

    } catch (error) {
      console.error('Email sending failed:', error);
      
      toast({
        title: "Error! 📧",
        description: `Failed to send message. Please try again or contact us directly at ${contactEmail}`,
        variant: "destructive"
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
      label: 'Email',
      value: contactEmail,
      href: `mailto:${contactEmail}`,
    },
    {
      label: 'Phone',
      value: '+1 (864) 810-4039',
      href: 'tel:+18648104039',
    },
    {
      label: 'Location',
      value: 'Greenville, SC',
      href: null,
    },
  ];

  const inputClass = 'peer journal-input';

  return (
    <section id="contact" className="journal-section contact-section journal-close" aria-labelledby="contact-title">
      <div className="journal-shell contact-layout">
        <div>
          <h2 id="contact-title">Tell me about your team.</h2>
          <p className="contact-deck">A few lines is enough. I'll read it myself and reply with whether this fits.</p>
          <ol className="home-contact-steps" role="list">
            <li><strong>You describe what you ship</strong><span>Stack, team size, what worries you.</span></li>
            <li><strong>We talk it through</strong><span>Where agents help, and where they shouldn't.</span></li>
            <li><strong>I propose a starting point</strong><span>Scoped, with what's in and what's out.</span></li>
          </ol>
          <dl className="contact-methods">
            {contactInfo.map(({ label, value, href }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{href ? <a href={href}>{value}</a> : value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <form data-testid="contact-us-form" tabIndex={-1} onSubmit={handleSubmit} className="journal-form space-y-4">

          {/* Name */}
          <div className="space-y-1">
            <label htmlFor="contact-name" className="block text-sm font-medium">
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
            <label htmlFor="contact-email" className="block text-sm font-medium">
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
            />
            <span id="email-hint" className="block text-sm contact-hint">Format: you@example.com</span>
            <p id="email-error" className="hidden text-sm contact-error peer-[&:user-invalid]:block">
              Please enter a valid email address.
            </p>
          </div>

          {/* Company (optional) */}
          <div className="space-y-1">
            <label htmlFor="contact-company" className="block text-sm font-medium">
              Company <span className="contact-hint text-sm font-normal">(optional)</span>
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
            <label htmlFor="contact-message" className="block text-sm font-medium">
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
            className="journal-button"
          >
            {isSubmitting ? 'Sending...' : 'Send message'}
          </button>
          <section id="contact-privacy" tabIndex={-1} aria-labelledby="contact-privacy-title" className="space-y-2 text-sm leading-relaxed">
            <h3 id="contact-privacy-title" className="font-semibold">Contact and analytics privacy</h3>
            <p>
              The form sends your contact details and message by email through Resend so I can respond to your inquiry.
              Please don't include passwords, credentials, or confidential files.
            </p>
            <details id="analytics-notice" ref={analyticsNotice} className="space-y-2">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">Website analytics</summary>
              <p>
                For security review and audience measurement, a self-hosted analytics tool records your full IP address,
                public pages viewed (including page titles and approved campaign labels), and referrer. For external or
                unknown referrers, only the origin (scheme, host and any port) is recorded. For known pages on this site,
                the referrer can also include the public page path and approved campaign labels. Unknown page paths on
                this site are recorded as the homepage path. Your browser sends standard request headers with basic
                browser and device details.
                Visits are measured using local request times and temporary visit and page-view identifiers. The tracker
                does not collect page performance timings, screen resolution, or extra device details.
                It records offer inquiry clicks by offer name, successful contact form submissions (not what you entered),
                and when you start and finish a demo run you chose. It does not automatically track links or time on page.
                Your IP address is used to estimate your location and sometimes your organization or internet provider.
                The site uses no analytics cookies.
              </p>
              <p>
                Individual visit records are deleted after 30 days. Backup copies can persist for up to about 37 days.
                Combined statistics are kept longer.
              </p>
              <p>
                To ask about your data or request deletion, email{' '}
                <a className="journal-link" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </p>
            </details>
          </section>
        </form>
        <p id="about" className="home-byline">I'm a software quality engineer based in Greenville, South Carolina.</p>
      </div>
    </section>
  );
};

export default Contact;