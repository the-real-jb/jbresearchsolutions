import { ArrowRight, Bot, ClipboardCheck, GitPullRequest } from 'lucide-react';

const offers = [
  {
    id: 'qa-sprint', name: 'Release QA Sprint', icon: ClipboardCheck,
    problem: 'You have a release coming up and need an independent check.',
    deliverable: 'Three critical staging flows tested, prioritized bug reports with repro evidence, and a ship-or-hold recommendation.',
    scope: 'One app, one browser. Fixes are out of scope.',
  },
  {
    id: 'playwright-ci', name: 'Playwright + CI Starter', icon: GitPullRequest,
    problem: 'Your team keeps testing the same flows by hand.',
    deliverable: 'A pull request with Playwright coverage for three agreed flows, a GitHub Actions check, and a short handoff.',
    scope: 'One repository and a working staging environment.',
  },
  {
    id: 'agent-evaluation', name: 'AI Coding-Agent Evaluation', icon: Bot,
    problem: 'You need to know whether an agent failed or its benchmark did.',
    deliverable: 'One reproducible benchmark audit with a scoring rubric, example failure, and recommended corrections.',
    scope: 'One existing coding task, evaluated in a controlled environment.',
  },
];

export default function Offers() {
  return (
    <section id="offers" data-testid="qa-engagements-section" className="journal-section offers-section" aria-labelledby="offers-title">
      <div className="journal-shell">
        <p className="kicker">02 / Engagements</p>
        <h2 id="offers-title">Start with a focused engagement</h2>
        <div className="offer-list">
          {offers.map(({ id, name, icon: Icon, problem, deliverable, scope }, index) => (
            <article key={id} id={id} className="offer-row">
              <div>
                <p className="offer-index"><Icon size={19} aria-hidden="true" /> 0{index + 1}</p>
                <h3>{name}</h3>
                <p>{problem}</p>
              </div>
              <div>
                <p><strong>You get:</strong> {deliverable}</p>
                <p className="offer-scope">{scope}</p>
                <a className="journal-link" href={`mailto:jb@jbresearchsolutions.com?subject=${encodeURIComponent(name + ' inquiry')}`}>
                  Ask about {name} <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
