import { ExternalLink } from 'lucide-react';

const links = [
  ['Engagements', '#offers'], ['Selected work', '#work'], ['About', '#about'],
  ['Contact', '#contact'], ['Contact privacy', '#contact-privacy'],
  ['GitHub', 'https://github.com/the-real-jb'],
];

export default function Footer() {
  return (
    <footer className="journal-footer">
      <div className="journal-shell footer-layout">
        <p className="footer-brand">JB Research Solutions</p>
        <nav aria-label="Footer navigation">
          <ul className="footer-links" role="list">
            {links.map(([label, href]) => (
              <li key={href}><a href={href}>{label}{label === 'GitHub' && <ExternalLink size={15} aria-hidden="true" />}</a></li>
            ))}
          </ul>
        </nav>
        <p className="footer-note">© {new Date().getFullYear()} JB Research Solutions. Greenville, SC.</p>
      </div>
    </footer>
  );
}
