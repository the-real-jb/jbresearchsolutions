import { ArrowDown, ArrowUpRight } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="journal-hero">
      <div className="journal-shell portfolio-intro progression-intro">
        <div>
          <p className="kicker">JB Research Solutions / Independent release QA</p>
          <h1>From tangled workflows to verified features.</h1>
          <p className="hero-deck">I’m James Bolding. Here’s how I traced a broken workflow in a private full-stack product from what a user needed to the fix, and used agent-assisted QA to check that it worked.</p>
          <div className="journal-actions">
            <a className="journal-button" href="#progression">Follow the repair <ArrowDown size={17} aria-hidden="true" /></a>
            <a className="journal-secondary" href="mailto:jb@jbresearchsolutions.com?subject=Release%20QA%20Sprint%20inquiry">Request a QA Sprint <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="progression-hero-proof">
          <p className="kicker">The user need: know what happened</p>
          <dl>
            <div><dt>Before</dt><dd>A failed scan could look like “no matches.”</dd></div>
            <div><dt>Change</dt><dd>A persistent scan job gave the dashboard a status to follow.</dd></div>
            <div><dt>Evidence</dt><dd>Five scanner browser scenarios passed on the local production build.</dd></div>
          </dl>
          <div className="proof-links">
            <a className="journal-link" href="#live-demo">Try the architecture explorer <ArrowDown size={15} aria-hidden="true" /></a>
            <a className="journal-link" href="#work">See Sample Work <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
