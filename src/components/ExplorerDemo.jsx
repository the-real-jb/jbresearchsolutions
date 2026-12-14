import { ArrowUpRight, ScanLine } from 'lucide-react';

const explorer = '/work/architecture-reference/explorer/';

export default function ExplorerDemo() {
  return (
    <section data-testid="architecture-explorer-section" id="live-demo" className="journal-section demo-section" aria-labelledby="demo-title">
      <div className="journal-shell">
        <div className="demo-heading">
          <div>
            <p className="kicker"><ScanLine size={15} aria-hidden="true" /> Interactive case study</p>
            <h2 id="demo-title">Follow the scan through the system.</h2>
            <p>Switch between the tangled path, the repair, the QA checks, and the cleaner target. Select a node to see why it matters.</p>
          </div>
          <a className="journal-link" href={explorer}>Open full-screen explorer <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <iframe className="explorer-frame" data-testid="architecture-explorer-frame" title="Interactive architecture explorer for a private full-stack product" src={explorer + '?embed=1'}
          sandbox="allow-scripts allow-downloads allow-modals" />
        <div className="demo-foot">
          <p>Public reconstruction of one workflow. Labels are generalized; the diagrams are not the app’s topology.</p>
          <a className="journal-link" href={explorer + '?view=repair'}>Open the repair walkthrough <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="journal-link" href="/work/architecture-reference/">Read the architecture case study <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
