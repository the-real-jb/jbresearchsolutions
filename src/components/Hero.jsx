import { ArrowDown, ArrowUpRight } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="journal-hero">
      <div className="journal-shell portfolio-intro">
        <div>
          <p className="kicker"><span className="edition-mark" /> JB Research Solutions / Greenville, SC</p>
          <h1>Independent QA for software and AI agents.</h1>
          <p className="hero-deck">I’m James Bolding. I help teams find what broke, verify the fix, and make a release decision they can explain.</p>
          <div className="journal-actions">
            <a className="journal-button" href="#live-demo">Try the architecture explorer <ArrowDown size={17} aria-hidden="true" /></a>
            <a className="journal-secondary" href="mailto:jb@jbresearchsolutions.com?subject=Release%20QA%20Sprint%20inquiry">Request a QA Sprint <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <aside className="portfolio-scope" aria-label="Ways I can help">
          <p className="kicker">What I do</p>
          <ul>
            <li><span>01</span> Test critical flows before release.</li>
            <li><span>02</span> Put regression checks into CI.</li>
            <li><span>03</span> Separate AI agent failures from bad benchmarks.</li>
          </ul>
          <a className="journal-link" href="#work">See Sample Work <ArrowDown size={15} aria-hidden="true" /></a>
        </aside>
      </div>
    </section>
  );
}
