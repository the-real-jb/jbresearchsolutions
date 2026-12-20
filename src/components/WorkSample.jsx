export function ArchitectureProof() {
  return (
    <>
      <figure className="architecture-figure">
        <div className="architecture-diagrams">
          <div><p>Current web</p><img src="/work/architecture-reference/tangled.svg" alt="Crossing paths show overlapping dependencies" width="320" height="145" loading="lazy" /></div>
          <div><p>Clean target</p><img src="/work/architecture-reference/clean.svg" alt="Separate paths show clearer ownership" width="320" height="145" loading="lazy" /></div>
        </div>
        <figcaption>Conceptual comparison, not an internal system map. The cleaner design is the goal, not a deployed result.</figcaption>
      </figure>
      <div className="proof-links">
        <a className="journal-link" href="/work/architecture-reference/explorer/?view=repair">Follow the repair step by step</a>
        <a className="journal-link" href="/work/architecture-reference/explorer/">Open the explorer</a>
      </div>
    </>
  );
}

export function LabProof() {
  // Source: public OBD lab case excerpt. The caption is a DRAFT trim of its caveat.
  return (
    <figure className="lab-proof">
      <figcaption>Illustrative excerpt, not a captured session.</figcaption>
      <pre><code>{'mode: READ-ONLY\nclear diagnostic codes: blocked'}</code></pre>
    </figure>
  );
}
