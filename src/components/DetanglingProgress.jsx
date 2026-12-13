const progression = [
  ['Start with the user need', 'Tell me whether my scan is running, found nothing, or failed. Those are three different outcomes.'],
  ['Trace the break', 'Follow the click from the dashboard through the request and the scan. Slow work outlasted the browser’s wait, and failures could look like empty results.'],
  ['Change one path', 'Give the scan a durable job and a status the dashboard can follow. Show an empty result only when the scan actually completes with no matches.'],
  ['Prove it works', 'Use agent-assisted QA to reproduce the symptom, review the change, and rerun regression checks. Five scanner browser scenarios passed against a local production build with controlled provider inputs.'],
  ['Map what comes next', 'The scanner repair merged to staging. Consolidating overlapping scan paths is a separate target, not a claim that the whole app was rebuilt.'],
];

export default function DetanglingProgress() {
  return (
    <section id="progression" data-testid="repair-progression-section" className="journal-section progression-section" aria-labelledby="progression-title">
      <div className="journal-shell">
        <p className="kicker">Private full-stack product / One workflow, end to end</p>
        <h2 id="progression-title">A scan is not done just because the request came back.</h2>
        <ol className="progression-list">
          {progression.map(([title, copy], n) => (
            <li key={title}>
              <span className="progression-number" aria-hidden="true">0{n + 1}</span>
              <div>
                <h3>{title}</h3><p>{copy}</p>
                {n === 1 && <a className="journal-link" href="#live-demo">Explore the before and after ↓</a>}
                {n === 3 && <a className="journal-link" href="/work/architecture-reference/#qa-validation">Read what the checks covered ↗</a>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
