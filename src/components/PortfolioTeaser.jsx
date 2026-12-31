const explorer = '/work/architecture-reference/explorer/';

export default function PortfolioTeaser({ showPortfolioLink = true }) {
  return (
    <section id="work" className="journal-section home-work" aria-labelledby="work-title">
      <div className="journal-shell home-work-panel">
        <h2 id="work-title">Evidence from the reference builds</h2>
        <p>What broke, what I changed, and what the checks actually proved.</p>
        <div className="proof-links">
          {showPortfolioLink && <a className="journal-button" href="/work/">See the work portfolio</a>}
          <a className="home-outline" href={explorer}>Open the interactive explorer</a>
          <a className="journal-link" href={`${explorer}?view=repair`}>Open the repair walkthrough</a>
        </div>
      </div>
    </section>
  );
}
