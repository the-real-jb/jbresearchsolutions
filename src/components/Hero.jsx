import { ArrowDown, ArrowUpRight } from 'lucide-react';

function ReleaseTrace() {
  return (
    <figure className="release-trace">
      <figcaption><span>THE RELEASE TRACE</span><span>FIG. 01</span></figcaption>
      <svg viewBox="0 0 480 280" role="img" aria-labelledby="trace-title trace-desc">
        <title id="trace-title">Two streams of work meet at a human release decision</title>
        <desc id="trace-desc">An agent proposes a change, independent checks produce evidence, and a person decides whether to ship or hold it.</desc>
        <defs>
          <pattern id="trace-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#729181" strokeOpacity=".28" /></pattern>
        </defs>
        <rect width="480" height="280" fill="url(#trace-grid)" />
        <g fill="none" strokeWidth="2">
          <path d="M37 72H169Q196 72 212 91L262 140H414" stroke="#eab598" />
          <path d="M37 207H166Q195 207 212 190L262 140" stroke="#cfe1a3" />
          <path d="M137 72V121Q137 138 122 138H60" stroke="#eab598" strokeDasharray="4 5" />
          <path d="M124 207V240H212" stroke="#cfe1a3" strokeDasharray="4 5" />
          <circle cx="262" cy="140" r="27" stroke="#eab598" strokeOpacity=".55" />
          <circle cx="262" cy="140" r="18" stroke="#eeeade" />
        </g>
        <g fill="#eab598"><circle cx="37" cy="72" r="6" /><circle cx="137" cy="72" r="4" /></g>
        <g fill="#cfe1a3"><circle cx="37" cy="207" r="6" /><circle cx="124" cy="207" r="4" /></g>
        <circle cx="262" cy="140" r="5" fill="#eeeade" />
        <path d="M417 131l9 9-9 9-9-9Z" fill="#cfe1a3" />
        <g fontFamily="ui-monospace, monospace" fontSize="16" fontWeight="700">
          <text x="31" y="50" fill="#eab598">AGENT CHANGE</text>
          <text x="31" y="185" fill="#cfe1a3">INDEPENDENT CHECKS</text>
          <text x="296" y="117" fill="#eeeade">HUMAN DECISION</text>
          <text x="296" y="168" fill="#eeeade">SHIP / HOLD</text>
        </g>
      </svg>
      <div className="trace-caption"><span>AI can propose a fix. Evidence informs the decision to ship.</span></div>
    </figure>
  );
}

export default function Hero() {
  return (
    <section id="hero" className="journal-hero">
      <div className="journal-shell">
        <div className="hero-layout">
          <div className="studio-intro">
            <p className="kicker"><span className="edition-mark" /> Independent quality engineering</p>
            <h1>Ship with <em>evidence.</em></h1>
            <p className="hero-deck">Release QA and AI agent evaluation for software teams. Find what broke, verify the fix, and know what still needs a human decision.</p>
            <div className="journal-actions">
              <a className="journal-button" href="mailto:jb@jbresearchsolutions.com?subject=Release%20QA%20Sprint%20inquiry">Request a QA Sprint <ArrowUpRight size={17} aria-hidden="true" /></a>
              <a className="journal-secondary" href="#work">See Sample Work <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <ReleaseTrace />
        </div>
        <dl className="studio-receipt" aria-label="What comes with a release QA sprint">
          <div><dt>01 / Agree the scope</dt><dd>Pick the three flows you can’t afford to break.</dd></div>
          <div><dt>02 / See what happened</dt><dd>Get reproducible findings from staging.</dd></div>
          <div><dt>03 / Make the call</dt><dd>Know what to fix now and what can wait.</dd></div>
        </dl>
      </div>
    </section>
  );
}
