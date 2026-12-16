import { contactEmail } from '@/content/contact';

const offers = [
  {
    id: 'pipeline-assessment', name: 'Pipeline Assessment',
    problem: 'You want agents in your delivery process but don’t know where they’re safe.',
    deliverable: 'A map of your current SDLC, the roles, lanes and gates that fit it, and a written pipeline blueprint.',
    scope: 'One team, one repository, about two weeks.',
  },
  {
    id: 'pipeline-build', name: 'Pipeline Build',
    problem: 'You’re ready to run agents on real work.',
    deliverable: 'The pipeline installed and tailored on one repository: agent profiles, model routing, handoff templates, policy checks, and one feature taken end to end as a pilot.',
    scope: 'One repository and a working staging environment.',
  },
  {
    id: 'qa-sprint', name: 'Release QA Sprint',
    problem: 'You have a release coming up and need an independent check.',
    deliverable: 'Three critical staging flows tested, prioritized bug reports with repro evidence, and a ship-or-hold recommendation.',
    scope: 'One app, one browser. Fixes are out of scope.',
  },
];

export default function Offers() {
  return (
    <section id="offers" data-testid="qa-engagements-section" className="journal-section offers-section" aria-labelledby="offers-title">
      <div className="journal-shell">
        <h2 id="offers-title">Ways to start</h2>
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
          I also take on Playwright and CI automation, AI coding-agent evaluation, k6 load testing, AWS testing and ongoing pipeline tuning.{' '}
          <a href="#contact">Ask about other work</a>
        </p>
      </div>
    </section>
  );
}
