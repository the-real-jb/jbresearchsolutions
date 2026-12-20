import { ExternalLink } from 'lucide-react';

import { footerLinks, siteName } from '../site-chrome.mjs';

export default function Footer() {
  return (
    <footer className="journal-footer">
      <div className="journal-chrome-shell footer-layout">
        <p className="footer-brand">{siteName}</p>
        <nav aria-label="Footer navigation">
          <ul className="footer-links" role="list">
            {footerLinks.map(([label, href]) => (
              <li key={href}><a href={href} rel={label === 'GitHub' ? 'noopener' : undefined}>{label}{label === 'GitHub' && <ExternalLink size={15} aria-hidden="true" />}</a></li>
            ))}
          </ul>
        </nav>
        <p className="footer-note">© {new Date().getFullYear()} JB Research Solutions. Greenville, SC.</p>
      </div>
    </footer>
  );
}
