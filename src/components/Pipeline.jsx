import { useState } from 'react';

const lanes = [
  { id: 'fast', name: 'Fast path', description: 'Typos, single-file fixes, config tweaks. Coder, then targeted QA.', skipped: ['scout', 'analyst', 'architect'] },
  { id: 'standard', name: 'Standard', description: 'A new endpoint or UI feature. Analyst writes acceptance criteria, coder builds, QA verifies.', skipped: ['scout', 'architect'] },
  { id: 'high-risk', name: 'High-risk', description: 'Money, auth, schema or concurrency. Scout and analyst in parallel, architect designs with a rollback, full QA with adversarial and security checks.', skipped: [] },
];

const stations = [
  ['scout', 'Scout', 'Read-only recon: finds the files, traces the call path, reads the logs.', 'a fast, low-cost model.', 'exact file:line facts.'],
  ['analyst', 'Analyst', 'Turns the request into binary acceptance criteria and edge cases.', 'a balanced model.', 'numbered acceptance criteria.'],
  ['architect', 'Architect', 'Designs the change, names the risks, writes the rollback.', 'a frontier reasoning model.', 'a decision record and plan.'],
  ['coder', 'Coder', 'Implements the approved plan in an isolated worktree, tests first.', 'a code-specialized model.', 'a branch, commits and test output.'],
  ['qa', 'QA', 'Verifies independently: regression, degraded paths, security.', 'a different model family from the coder.', 'a pass or fail receipt per criterion.'],
];

export default function Pipeline({ interactive = true }) {
  const [lane, setLane] = useState(lanes[1]);
  const skipped = [lane.skipped.slice(0, -1).join(', '), lane.skipped.at(-1)].filter(Boolean).join(' and ');
  return (
    <section id="pipeline" className="journal-section pipeline-section" data-testid="pipeline-section" aria-labelledby="pipeline-title">
      <div className="journal-shell">
        <h2 id="pipeline-title">One pipeline, five specialists, one orchestrator.</h2>
        <p className="pipeline-lead">Hermes Agent breaks the work down, routes each task to the specialist and model that fit it, and holds every handoff to a written artifact. No agent approves its own work.</p>
        {interactive ? (
          <fieldset className="pipeline-lanes" data-testid="pipeline-lane-selector">
            <legend>Routing lane</legend>
            <div className="pipeline-options">
              {lanes.map(option => (
                <label key={option.id}>
                  <input type="radio" name="routing-lane" value={option.id} checked={lane.id === option.id}
                    aria-describedby="pipeline-lane-description" onChange={() => setLane(option)} />
                  <span>{option.name}</span>
                </label>
              ))}
            </div>
            <p id="pipeline-lane-description">{lane.description}</p>
          </fieldset>
        ) : (
          <ul className="pipeline-lanes">
            {lanes.map(option => <li key={option.id}><strong>{option.name}</strong><p>{option.description}</p></li>)}
          </ul>
        )}
        {interactive && (
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {`${lane.name}: ${skipped ? `${skipped} skipped` : 'all five specialists active'}.`}
          </p>
        )}
        <ol className="pipeline-stations">
          {stations.map(([slug, role, job, model, artifact]) => {
            const active = !interactive || !lane.skipped.includes(slug);
            return (
              <li key={slug} data-testid={`pipeline-station-${slug}`} data-active={active}>
                <div>
                  <h3>{role}</h3>
                  {!active && <span className="pipeline-skipped">
                    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                      <rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="currentColor" />
                      <path d="M5 8h6" stroke="currentColor" />
                    </svg>
                    Skipped in this lane
                  </span>}
                </div>
                <p>{job}</p>
                <dl>
                  <div><dt>Runs on:</dt> <dd>{model}</dd></div>
                  <div><dt>Hands off:</dt> <dd>{artifact}</dd></div>
                </dl>
              </li>
            );
          })}
        </ol>
        <p className="pipeline-foot">The orchestrator runs on a frontier reasoning model and switches providers on failure, so a single outage doesn’t stop delivery. Merge, deploy, secrets and scope stay with a human owner.</p>
      </div>
    </section>
  );
}
