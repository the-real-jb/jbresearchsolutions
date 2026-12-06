import { ArrowUpRight, ScanLine } from 'lucide-react';

const explorer = '/work/architecture-reference/explorer/';

export default function ExplorerDemo() {
  return (
    <section id="live-demo" className="journal-section demo-section" aria-labelledby="demo-title">
      <div className="journal-shell">
        <div className="demo-heading">
          <div>
            <p className="kicker"><ScanLine size={15} aria-hidden="true" /> Live portfolio demo / TheRealGameTime</p>
            <h2 id="demo-title">See how the pieces fit.</h2>
            <p>Compare the actual dependency map with the proposed architecture. Try <strong>Current Tangled Web</strong> and select a node to trace it from service to screen.</p>
          </div>
          <a className="journal-link" href={explorer}>Open full-screen explorer <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <iframe
          className="explorer-frame"
          title="Interactive TheRealGameTime architecture explorer"
          src={explorer + '?embed=1'}
          sandbox="allow-scripts allow-downloads allow-modals"
        />
        <div className="demo-foot">
          <p>Interactive project snapshot. The clean web is a design target, not a deployed result.</p>
          <a className="journal-link" href={explorer + '?trace=ui-hunter'}>Trace Options Hunter <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="journal-link" href="/work/architecture-reference/">Read the architecture case study <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
