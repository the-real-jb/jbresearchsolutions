import { CircleDot, ShieldCheck, Users } from 'lucide-react';
import { contactEmail } from '../content/contact.js';

const promises = [
  [Users, 'A team built for your stack', 'Agents tuned to your codebase, risks and release rules.'],
  [ShieldCheck, 'Independent checks on every change', 'The agent that builds never grades its own work.'],
  [CircleDot, 'You keep the release button', 'Every change arrives with a record of what was checked.'],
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
      <div className="journal-shell">
        <p className="home-audience">For engineering leads putting AI agents to work</p>
        <h1 id="intro-title">Ship AI-written code you can <em>actually</em> trust.</h1>
        <p className="hero-deck">I set up a team of AI agents for your codebase: one plans, one builds, a different one tests. Nothing ships until you approve it.</p>
        <div className="journal-actions">
          <a className="journal-button" href={interactive ? '#contact' : `mailto:${contactEmail}`}
            onClick={interactive ? focusDestination : undefined}>Tell me about your team</a>
          {interactive ? <a className="home-outline" href="#demo" onClick={focusDestination}>Try the demo</a>
            : <a className="home-outline" href="/work/">See the work portfolio</a>}
        </div>
        <ul className="home-promises" role="list">
          {promises.map(([Icon, title, detail]) => (
            <li key={title}>
              <Icon aria-hidden="true" data-human-approval={Icon === CircleDot ? '' : undefined} />
              <strong>{title}</strong>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
