import { ArrowUpRight } from 'lucide-react';

const links = [
  ['Engagements', '#offers'], ['Selected work', '#work'], ['About', '#about'],
  ['Contact', '#contact'], ['Contact privacy', '#contact-privacy'],
  ['GitHub', 'https://github.com/the-real-jb'],
];

export default function Footer() {
  return (
    <footer className="journal-footer">
      <div className="journal-shell">
        <p className="mb-4 font-semibold">JB Research Solutions</p>
        <nav aria-label="Footer navigation">
          <ul className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {links.map(([label, href]) => (
              <li key={href}><a href={href}>{label}{label === 'GitHub' && <ArrowUpRight size={15} aria-hidden="true" />}</a></li>
            ))}
          </ul>
        </nav>
        <p className="text-sm">© {new Date().getFullYear()} JB Research Solutions. Greenville, SC.</p>
      </div>
    </footer>
  );
}
