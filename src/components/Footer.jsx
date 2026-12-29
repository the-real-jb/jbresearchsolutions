import { ExternalLink } from 'lucide-react';

import { footerLinks, siteName } from '../site-chrome.mjs';

function openAnalyticsNotice() {
  const notice = document.getElementById('analytics-notice');
  if (notice) notice.open = true;
}

export default function Footer() {
  return (
    <footer className="journal-footer">
      <div className="journal-chrome-shell footer-layout">
        <p className="footer-brand">{siteName}</p>
        <nav aria-label="Footer navigation">
          <ul className="footer-links" role="list">
            {footerLinks.map(([label, href]) => (
              <li key={href}><a href={href} onClick={href === '#contact-privacy' ? openAnalyticsNotice : undefined} rel={label === 'GitHub' ? 'noopener' : undefined}>{label}{label === 'GitHub' && <ExternalLink size={15} aria-hidden="true" />}</a></li>
            ))}
          </ul>
        </nav>
        <p className="footer-note">© {new Date().getFullYear()} JB Research Solutions. Greenville, SC.</p>
      </div>
    </footer>
  );
}
