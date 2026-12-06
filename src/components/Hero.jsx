import { ArrowDown, ArrowUpRight } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="journal-hero">
      <div className="journal-shell hero-layout">
        <div>
          <p className="kicker"><span className="edition-mark" /> Independent quality engineering · Greenville, SC</p>
          <h1>Release QA and AI agent evaluation for software teams</h1>
          <p className="hero-deck">Get a second set of eyes on your next release, add regression tests to CI, or find out why your coding agent missed the mark.</p>
          <div className="journal-actions">
            <a className="journal-button" href="mailto:jb@jbresearchsolutions.com?subject=Release%20QA%20Sprint%20inquiry">Request a QA Sprint <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className="journal-secondary" href="#work">See Sample Work <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <aside className="hero-note" aria-label="What a QA sprint delivers">
          <p className="kicker">Field notes / Release QA</p>
          <ol>
            <li><span aria-hidden="true">01</span> Pick the three flows you can’t afford to break.</li>
            <li><span aria-hidden="true">02</span> Test on staging and capture reproducible evidence.</li>
            <li><span aria-hidden="true">03</span> Get a prioritized bug list and a ship-or-hold recommendation.</li>
          </ol>
        </aside>
      </div>
    </section>
  );
}
