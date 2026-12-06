import { ArrowUpRight } from 'lucide-react';

const workflow = [
  ['Plan and build', 'Task-specific profiles'],
  ['Review and repair', 'Separate review · test reruns'],
  ['Document and release', 'Handoff · staging gate'],
];

export default function WorkSample() {
  return (
    <section id="work" className="journal-section work-section" aria-labelledby="work-title">
      <div className="journal-shell">
        <p className="kicker">01 / Case files</p>
        <h2 id="work-title">Evidence from the field</h2>
        <article className="featured-case">
          <div>
            <p className="case-meta">Featured · TheRealGameTime · AI-assisted delivery</p>
            <h3>I rebuilt my software workflow around specialized AI agents</h3>
            <p>I use Hermes Agent and task-specific profiles to plan, build, review and document changes. When checks fail, agents investigate, propose a repair and rerun the tests before a change moves forward.</p>
            <a className="journal-link" href="/work/agentic-sdlc/">Read the agent-assisted SDLC case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <figure className="case-evidence">
            <figcaption className="kicker">Workflow / From issue to release</figcaption>
            <ol>
              {workflow.map(([stage, checks]) => (
                <li key={stage}><span>{stage}</span><strong className="response-ok">{checks}</strong></li>
              ))}
            </ol>
          </figure>
        </article>
        <article className="architecture-highlight">
          <div>
            <p className="case-meta">02 · TheRealGameTime · Architecture reference</p>
            <h3>From a tangled web to a clean architecture</h3>
            <p>An interactive reference traces how services, APIs and screens connect today, then compares that map with a cleaner design and a staged roadmap.</p>
            <a className="journal-link" href="/work/architecture-reference/">Read the architecture reference case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <figure className="architecture-figure">
            <div className="architecture-diagrams">
              <div><p className="kicker">Current web</p><img src="/work/architecture-reference/tangled.svg" alt="Crossing paths show overlapping dependencies" width="320" height="145" loading="lazy" /></div>
              <div><p className="kicker">Clean target</p><img src="/work/architecture-reference/clean.svg" alt="Separate paths show clearer ownership" width="320" height="145" loading="lazy" /></div>
            </div>
            <figcaption>Simplified view. The cleaner design is the goal, not a deployed result.</figcaption>
          </figure>
        </article>
        <div className="case-index case-index-three">
          <article>
            <p className="case-meta">03 · Production incident</p>
            <h3>The site was up. Inquiries weren’t getting through.</h3>
            <p>The homepage returned 200 while the contact API returned 503. A real test email verified recovery.</p>
            <pre aria-label="Observed inquiry path"><code>{'Homepage: 200\nContact API: 503\nAfter fix: email delivered'}</code></pre>
            <a className="journal-link" href="/work/contact-recovery/">Read the contact recovery case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </article>
          <article>
            <p className="case-meta">04 · Data quality</p>
            <h3>When a working dashboard hides a data failure</h3>
            <p>A controlled fixture showed why Market Mood dropped a valid quote and could display a plausible fallback.</p>
            <pre aria-label="Illustrative synthetic fixture"><code>{'{ "s": "ok", "c": [18.42] }'}</code></pre>
            <a className="journal-link" href="/work/market-mood/">Read the Market Mood case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </article>
          <article>
            <p className="case-meta">05 · Diagnostic tooling</p>
            <h3>A diagnostic console that starts in read-only mode</h3>
            <p>The F-150 OBD lab puts command checks between the operator and the adapter, and records what happens in each session.</p>
            <pre aria-label="Illustration of default console behavior"><code>{'mode: READ-ONLY\nclear diagnostic codes: blocked'}</code></pre>
            <a className="journal-link" href="/work/obd-lab/">Read the OBD lab case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </article>
        </div>
      </div>
    </section>
  );
}
