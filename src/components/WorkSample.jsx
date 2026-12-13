const workflow = [
  ['Plan and build', 'Task-specific profiles'],
  ['Review and repair', 'Separate review and test reruns'],
  ['Document and release', 'Handoff and staging gate'],
];

export default function WorkSample() {
  return (
    <section id="work" data-testid="selected-work-section" className="journal-section work-section" aria-labelledby="work-title">
      <div className="journal-shell">
        <div className="studio-section-head">
          <h2 id="work-title">Evidence from the field</h2>
          <p>What broke, what I changed, and what the checks actually proved.</p>
        </div>
        <article className="featured-case">
          <div>

            <h3>I rebuilt my software workflow around specialized AI agents</h3>
            <p>I use Hermes Agent and task-specific profiles to plan, build, review and document changes. When checks fail, agents investigate, propose a repair and rerun the tests before a change moves forward.</p>
            <a className="journal-link" href="/work/agentic-sdlc/">Read the agent-assisted SDLC case study</a>
          </div>
          <figure className="case-evidence">
            <figcaption className="kicker">Workflow from issue to release</figcaption>
            <ol>
              {workflow.map(([stage, checks]) => (
                <li key={stage}><span>{stage}</span><strong>{checks}</strong></li>
              ))}
            </ol>
          </figure>
        </article>
        <article className="architecture-highlight">
          <div>

            <h3>From a tangled web to a clean architecture</h3>
            <p>Follow a single scanner workflow from the original symptom to the repair, tested behavior and the next design target. The public explorer uses generalized diagrams.</p>
            <div className="proof-links">
              <a className="journal-link" href="#progression">Follow the repair step by step</a>
              <a className="journal-link" href="/work/architecture-reference/">Read the architecture reference case study</a>
            </div>
          </div>
          <figure className="architecture-figure">
            <div className="architecture-diagrams">
              <div><p>Current web</p><img src="/work/architecture-reference/tangled.svg" alt="Crossing paths show overlapping dependencies" width="320" height="145" loading="lazy" /></div>
              <div><p>Clean target</p><img src="/work/architecture-reference/clean.svg" alt="Separate paths show clearer ownership" width="320" height="145" loading="lazy" /></div>
            </div>
            <figcaption>Conceptual comparison, not an internal system map. The cleaner design is the goal, not a deployed result.</figcaption>
          </figure>
        </article>
        <div className="case-index case-index-three" aria-label="More case studies">
          <article>

            <h3>Issue Identified: The site was up. Inquiries weren’t getting through.</h3>
            <p>The homepage returned 200 while the contact API returned 503. A real test email verified recovery.</p>
            
            <a className="journal-link" href="/work/contact-recovery/">Read the contact recovery case study</a>
          </article>
          <article>

            <h3>A diagnostic console that starts in read-only mode</h3>
            <p>The F-150 OBD lab puts command checks between the operator and the adapter, and records what happens in each session.</p>
            
            <a className="journal-link" href="/work/obd-lab/">Read the OBD lab case study</a>
          </article>
        </div>
      </div>
    </section>
  );
}
