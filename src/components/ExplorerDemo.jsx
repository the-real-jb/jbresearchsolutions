import { useSyncExternalStore } from 'react';

const explorer = '/work/architecture-reference/explorer/';
const desktop = window.matchMedia('(min-width: 900px)');
const subscribe = (callback) => {
  desktop.addEventListener('change', callback);
  return () => desktop.removeEventListener('change', callback);
};
const getSnapshot = () => desktop.matches;

export default function ExplorerDemo() {
  const showEmbed = useSyncExternalStore(subscribe, getSnapshot);
  return (
    <section data-testid="architecture-explorer-section" id="live-demo" className="journal-section demo-section" aria-labelledby="demo-title">
      <div className="journal-shell">
        <div className="demo-heading">
          <div>
            <h2 id="demo-title">Follow the scan through the system.</h2>
            {showEmbed && <p>Switch between the tangled path, the repair, the QA checks, and the cleaner target. Select a node to see why it matters.</p>}
          </div>
          {showEmbed && <a className="journal-link" href={explorer}>Open full-screen explorer</a>}
        </div>
        {showEmbed ? (
          <iframe className="explorer-frame" data-testid="architecture-explorer-frame" title="Interactive architecture explorer for a private full-stack product"
            src={`${explorer}?embed=1&theme=dark`} loading="lazy" sandbox="allow-scripts allow-downloads allow-modals" />
        ) : (
          <figure className="architecture-figure explorer-fallback" data-testid="architecture-explorer-fallback">
            <div className="architecture-diagrams">
              <div><p>Current web</p><img src="/work/architecture-reference/tangled.svg" alt="Crossing paths show overlapping dependencies" width="320" height="145" loading="lazy" /></div>
              <div><p>Clean target</p><img src="/work/architecture-reference/clean.svg" alt="Separate paths show clearer ownership" width="320" height="145" loading="lazy" /></div>
            </div>
            <figcaption>Conceptual comparison, not an internal system map. The cleaner design is the goal, not a deployed result.</figcaption>
            <a className="journal-link" href={explorer}>Open the interactive explorer</a>
          </figure>
        )}
        <div className="demo-foot">
          <p>Public reconstruction of one workflow. Labels are generalized; the diagrams are not the app’s topology.</p>
          <a className="journal-link" href={`${explorer}?view=repair`}>Open the repair walkthrough</a>
          <a className="journal-link" href="/work/architecture-reference/">Read the architecture case study</a>
        </div>
      </div>
    </section>
  );
}
