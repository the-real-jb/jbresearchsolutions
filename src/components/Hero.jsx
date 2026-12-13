import { useState } from 'react';
import { contactEmail } from '../content/contact';

const tracePath = (value) => {
  const variation = 1 - value / 100;
  const y = offset => 42 + offset * variation;
  const x = offset => 160 + offset * variation;
  return `M 8 42 C ${x(240)} ${y(-65)} ${x(-200)} ${y(-20)} 160 42 S ${x(-200)} ${y(100)} 312 42`;
};

function Trace({ value, label }) {
  return (
    <svg viewBox="0 0 320 84" width="320" height="84" role={label ? 'img' : undefined}
      aria-label={label} aria-hidden={label ? undefined : true}>
      <line x1="8" x2="312" y1="42" y2="42" className="trace-baseline" />
      <path d={tracePath(value)} vectorEffect="non-scaling-stroke" />
      <circle cx="312" cy="42" r="3" />
    </svg>
  );
}

function SignalTrace() {
  const [value, setValue] = useState(0);
  const reading = value === 0 ? 'Tangled' : value === 100 ? 'Calibrated' : `${value}% calibrated`;
  return (
    <section className="signal-trace" data-testid="signal-trace-section" aria-labelledby="signal-trace-title">
      <div className="signal-caption">
        <h2 id="signal-trace-title">Signal trace</h2>
        <span>Illustration</span>
      </div>
      <div className="trace-interactive">
        <Trace value={value} />
        <div className="trace-endpoints" aria-hidden="true"><span>Tangled</span><span>Calibrated</span></div>
        <input type="range" min="0" max="100" value={value} aria-labelledby="signal-trace-title" aria-valuetext={reading}
          onChange={event => setValue(event.currentTarget.valueAsNumber)} />
      </div>
      <div className="trace-static">
        <figure><Trace value={0} label="Tangled" /><figcaption aria-hidden="true">Tangled</figcaption></figure>
        <figure><Trace value={100} label="Calibrated" /><figcaption aria-hidden="true">Calibrated</figcaption></figure>
      </div>
    </section>
  );
}

const magneticPointer = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function moveCTA(event) {
  if (event.pointerType !== 'mouse' || !window.matchMedia(magneticPointer).matches) return;
  const anchor = event.currentTarget;
  const { left, top, width, height } = anchor.getBoundingClientRect();
  const x = (event.clientX - left - width / 2) * .12;
  const y = (event.clientY - top - height / 2) * .12;
  const scale = Math.min(1, 4 / (Math.hypot(x, y) || 1));
  anchor.style.setProperty('--magnetic-offset', `translate(${x * scale}px, ${y * scale}px)`);
}

function resetCTA(event) {
  event.currentTarget.style.removeProperty('--magnetic-offset');
}

export default function Hero({ interactive = true }) {
  return (
    <section id="hero" className="journal-hero" data-testid="intro-section" aria-labelledby="intro-title">
      <div className={interactive ? 'journal-shell portfolio-intro' : 'journal-shell'}>
        <div>
          <h1 id="intro-title">Release QA and AI agent evaluation for software teams.</h1>
          <p className="hero-deck">I’m James Bolding, a software quality engineer based in Greenville, South Carolina. I test releases before they ship, add Playwright checks to CI, and evaluate AI coding agents on reproducible tasks.</p>
          <div className="journal-actions">
            <a className="journal-button intro-cta" href={interactive ? '#contact' : `mailto:${contactEmail}`} onPointerMove={moveCTA}
              onPointerLeave={resetCTA} onPointerCancel={resetCTA}>Request a QA sprint</a>
            <a className="journal-secondary" href="#work">See selected work</a>
          </div>
        </div>
        {interactive && <div className="intro-instrument">
          <div className="intro-offer">
            <h2>A Release QA Sprint returns:</h2>
            <ul>
              <li>Three critical staging flows tested</li>
              <li>Prioritized bug reports with repro evidence</li>
              <li>A ship-or-hold recommendation</li>
            </ul>
            <p className="intro-readout">One app, one browser. Fixes are out of scope.</p>
          </div>
          <SignalTrace />
        </div>}
      </div>
    </section>
  );
}
