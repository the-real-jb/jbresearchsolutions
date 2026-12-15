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

function DelegationTrace() {
  return (
    <figure className="delegation-trace" data-testid="delegation-trace">
      <figcaption>Illustrative trace, not a captured run.</figcaption>
      <ul>
        <li>task <code>fix(api): stale quote after reconnect</code> · lane <code>standard</code></li>
        <li>scout · fast model · file:line map</li>
        <li>analyst · balanced model · 4 acceptance criteria</li>
        <li>coder · code model · branch + tests</li>
        <li>QA · second model family · 4 of 4 met, 1 skip recorded</li>
        <li>owner · merge gate</li>
      </ul>
    </figure>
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
          <h1 id="intro-title">An agentic SDLC pipeline, tailored to your team.</h1>
          <p className="hero-deck">I’m a software quality engineer in Greenville, South Carolina. I build multi-agent delivery pipelines on Hermes Agent: analyst, architect, coder and QA agents, each running on the model suited to its job, with independent checks and a written record at every step. Then I adapt the pipeline to your stack, your risks and your release rules.</p>
          <div className="journal-actions">
            <a className="journal-button intro-cta" href={interactive ? '#contact' : `mailto:${contactEmail}`} onPointerMove={moveCTA}
              onPointerLeave={resetCTA} onPointerCancel={resetCTA}>Plan your pipeline</a>
            <a className="journal-secondary" href="#pipeline">See how it works</a>
          </div>
        </div>
        {interactive && <div className="intro-instrument">
          <DelegationTrace />
          <SignalTrace />
        </div>}
      </div>
    </section>
  );
}
