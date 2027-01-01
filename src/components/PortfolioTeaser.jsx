const explorer = '/work/architecture-reference/explorer/';

const proofs = [
  ['gate', 'Bad data passed inspection'],
  ['risk', '$50 cap, unlimited loss'],
  ['merge', 'Two good changes, broken build'],
];

export default function PortfolioTeaser({ showPortfolioLink = true }) {
  return (
    <section id="work" className="journal-section home-work" aria-labelledby="work-title">
      <div className="journal-shell home-work-panel">
        <h2 id="work-title">Run real defects</h2>
        <ul className="home-proofs" role="list">
          {proofs.map(([id, title]) => (
            <li key={id}><a href={`/work/#proof-${id}`}>{title}</a></li>
          ))}
        </ul>
        <div className="proof-links">
          {showPortfolioLink && <a className="journal-button" href="/work/">See the work portfolio</a>}
          <a className="home-outline" href={explorer}>Open the interactive explorer</a>
          <a className="journal-link" href={`${explorer}?view=repair`}>Open the repair walkthrough</a>
        </div>
      </div>
    </section>
  );
}
