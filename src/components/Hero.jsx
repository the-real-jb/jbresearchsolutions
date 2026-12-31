import { contactEmail } from '../content/contact.js';

const steps = [
  ['Audit', 'Site, code, docs and pipeline'],
  ['Snapshot', 'A restore point comes first'],
  ['Build', 'Agents do most of the work'],
  ['Challenge', 'Other agents try to prove it wrong'],
  ['You decide', 'Approve or send back'],
  ['Release and watch', 'A second team ships and tracks'],
];

function focusDestination(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const { hash } = event.currentTarget;
  const section = document.querySelector(hash);
  if (!section) return;
  event.preventDefault();
  if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  section.scrollIntoView();
  (hash === '#contact' ? section.querySelector('form') : section)?.focus({ preventScroll: true });
}

export default function Hero({ interactive = true }) {
  return (
    <section id="hero" className="home-hero journal-hero" aria-labelledby="intro-title">
      <div className="journal-shell home-hero-layout">
        <div>
          <h1 id="intro-title">An agentic SDLC for the work your team keeps putting off</h1>
          <p className="hero-deck">Hand me the slow, repetitive jobs. AI agents audit everything first, save a restore point, do the work, then argue with the result. You approve what ships.</p>
          <div className="journal-actions">
            <a className="journal-button" href={interactive ? '#contact' : `mailto:${contactEmail}`}
              onClick={interactive ? focusDestination : undefined}>Tell me what's slowing you down</a>
            {interactive ? <a className="home-outline" href="#demo" onClick={focusDestination}>Try the demo</a>
              : <a className="home-outline" href="/work/">See the work portfolio</a>}
          </div>
        </div>
        <div className="home-path">
          <h2 id="path-title">One change, start to finish</h2>
          <ol role="list" aria-labelledby="path-title">
            {steps.map(([name, detail]) => (
              <li key={name} data-human-approval={name === 'You decide' ? '' : undefined}>
                <strong>{name}</strong>
                <span>{detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
