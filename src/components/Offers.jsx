import { contactEmail } from '@/content/contact';

const offers = [
  {
    id: 'qa-sprint', name: 'Release QA Sprint',
    problem: 'You have a release coming up and need an independent check.',
    deliverable: 'Three critical staging flows tested, prioritized bug reports with repro evidence, and a ship-or-hold recommendation.',
    scope: 'One app, one browser. Fixes are out of scope.',
  },
  {
    id: 'playwright-ci', name: 'Playwright + CI Starter',
    problem: 'Your team keeps testing the same flows by hand.',
    deliverable: 'A pull request with Playwright coverage for three agreed flows, a GitHub Actions check, and a short handoff.',
    scope: 'One repository and a working staging environment.',
  },
  {
    id: 'agent-evaluation', name: 'AI Coding-Agent Evaluation',
    problem: 'You need to know whether an agent failed or its benchmark did.',
    deliverable: 'One reproducible benchmark audit with a scoring rubric, example failure, and recommended corrections.',
    scope: 'One existing coding task, evaluated in a controlled environment.',
  },
];

export default function Offers() {
  return (
    <section id="offers" data-testid="qa-engagements-section" className="journal-section offers-section" aria-labelledby="offers-title">
      <div className="journal-shell">
        <h2 id="offers-title">Start with a focused engagement</h2>
        <div>
          {offers.map(({ id, name, problem, deliverable, scope }) => (
            <article key={id} id={id} className="offer-row">
              <div>
                <h3>{name}</h3>
                <p>{problem}</p>
              </div>
              <div>
                <p><strong>You get:</strong> {deliverable}</p>
                <p className="offer-scope">{scope}</p>
                <a className="journal-link" href={`mailto:${contactEmail}?subject=${encodeURIComponent(name + ' inquiry')}`}>
                  Ask about {name}
                </a>
              </div>
            </article>
          ))}
        </div>
        <p id="services" className="engagements-more" data-testid="qa-engagements-services">
          I also take on work outside these packages: full-stack testing with k6, Playwright and Cypress, AWS testing, site reliability automation, automation strategy, and AI agents in the SDLC.{' '}
          <a href="#contact">Ask about other work</a>
        </p>
      </div>
    </section>
  );
}
