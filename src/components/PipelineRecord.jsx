const entries = [
  ['Active-work dashboard', 'two active efforts at most; everything else is parked with a written gate'],
  ['Plans with verified checkboxes', 'a step is ticked only after its check passes'],
  ['Handoff logs', 'the next session resumes at the first unmet criterion, not the last chat message'],
  ['Decisions in the PR', 'anything not obvious from the diff gets a one-line reason'],
  ['Docs-sync agent', 'indexes Git changes, removes stale docs and stamps an audit header'],
  ['One prompt, every tool', 'a canonical agent definition is synced to each coding assistant'],
  ['Shared policy checks', 'CI and agents run the same scripts, so they can’t disagree'],
];

export default function PipelineRecord() {
  return (
    <section id="record" className="journal-section pipeline-record-section" data-testid="record-section" aria-labelledby="pipeline-record-title">
      <div className="journal-shell">
        <h2 id="pipeline-record-title">The pipeline documents itself.</h2>
        <p className="pipeline-lead">Every step leaves something a person or the next agent can check, so work survives a dropped session, a model switch or a new teammate.</p>
        <dl className="pipeline-record">
          {entries.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
        </dl>
        <p className="pipeline-foot">Reference build: a private full-stack trading platform. The same workflow runs this site’s repository.</p>
      </div>
    </section>
  );
}
