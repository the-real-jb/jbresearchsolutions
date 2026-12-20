import { useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import EvidenceRecord from './EvidenceRecord';
import { cases } from '../content/cases';

const getNarrow = () => window.matchMedia('(width < 640px)');
const subscribe = callback => {
  const query = getNarrow();
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
const narrowSnapshot = () => getNarrow().matches;
const serverSnapshot = () => false;

export function ArchitectureProof({ interactive, portfolio = false }) {
  const isNarrow = useSyncExternalStore(subscribe, narrowSnapshot, serverSnapshot);
  const segmented = interactive && isNarrow;
  const [after, setAfter] = useState(false);
  return (
    <>
      {segmented && <div className="proof-toggle" role="group" aria-label="Diagram view" data-testid="selected-work-proof-toggle">
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Before</button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>After repair</button>
      </div>}
      <figure className="architecture-figure">
        <div className="architecture-diagrams" data-segmented={segmented || undefined}>
          <div hidden={segmented && after}><p>Current web</p><img src="/work/architecture-reference/tangled.svg" alt="Crossing paths show overlapping dependencies" width="320" height="145" loading="lazy" /></div>
          <div hidden={segmented && !after}><p>Clean target</p><img src="/work/architecture-reference/clean.svg" alt="Separate paths show clearer ownership" width="320" height="145" loading="lazy" /></div>
        </div>
        <figcaption>Conceptual comparison, not an internal system map. The cleaner design is the goal, not a deployed result.</figcaption>
      </figure>
      <div className="proof-links">
        {(interactive || portfolio) && <a className="journal-link" href={portfolio ? '/work/architecture-reference/explorer/?view=repair' : '#progression'}>Follow the repair step by step</a>}
        <a className="journal-link" href={interactive ? '#live-demo' : '/work/architecture-reference/explorer/'}>Open the explorer</a>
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

const tabId = slug => `case-tab-${slug}`;
const panelId = slug => `case-panel-${slug}`;

export default function WorkSample({ interactive = true }) {
  const [selected, setSelected] = useState(0);
  const requested = useRef(0);
  const tabs = useRef(null);
  const transition = useRef(null);

  function select(index, moveFocus = false) {
    if (index === requested.current) return;
    requested.current = index;
    const activate = () => {
      if (requested.current !== index) return;
      flushSync(() => setSelected(index));
      if (moveFocus) tabs.current.children[index]?.focus({ preventScroll: true });
    };
    transition.current?.skipTransition();
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      transition.current = document.startViewTransition(activate);
    } else {
      activate();
    }
  }

  function onTabKey(event) {
    let index;
    switch (event.key) {
      case 'ArrowRight': index = (requested.current + 1) % cases.length; break;
      case 'ArrowLeft': index = (requested.current + cases.length - 1) % cases.length; break;
      case 'Home': index = 0; break;
      case 'End': index = cases.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(index, true);
  }

  return (
    <section id="work" data-testid="selected-work-section" className="journal-section work-section" aria-labelledby="work-title">
      <div className="journal-shell">
        <header className="studio-section-head">
          <h2 id="work-title">Evidence from the reference builds</h2>
          <p>What broke, what I changed, and what the checks actually proved.</p>
        </header>
        {interactive && <div className="case-tabs" ref={tabs} role="tablist" aria-label="Select a case" onKeyDown={onTabKey}>
          {cases.map(({ slug, tab }, index) => (
            <button key={slug} type="button" role="tab" id={tabId(slug)} aria-controls={panelId(slug)}
              tabIndex={selected === index ? 0 : -1} aria-selected={selected === index} onClick={() => select(index)}>{tab}</button>
          ))}
        </div>}
        <div className="case-records">
          {cases.map((entry, index) => {
            const { slug } = entry;
            const panel = interactive ? { className: 'case-panel', id: panelId(slug), role: 'tabpanel', 'aria-labelledby': tabId(slug), tabIndex: 0, hidden: index !== selected } : {};
            return <div key={slug} {...panel}>
              <EvidenceRecord {...entry} proof={slug === 'architecture-reference' ? <ArchitectureProof interactive={interactive} /> : slug === 'obd-lab' ? <LabProof /> : null} />
            </div>;
          })}
        </div>
      </div>
    </section>
  );
}
