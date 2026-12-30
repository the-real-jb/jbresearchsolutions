import { trackEvent } from '../lib/analytics';

const offers = [
  ['pipeline-assessment', 'Pipeline Assessment', 'Find where agents are safe in your process. You get a map of your SDLC and a written pipeline blueprint, in about two weeks.'],
  ['pipeline-build', 'Pipeline Build', 'Run agents on real work. You get the pipeline installed and tailored on one repository, with one feature taken end to end.'],
  ['qa-sprint', 'Release QA Sprint', 'Get an independent check before a release. You get three critical staging flows tested and a ship-or-hold recommendation. One app, one browser; fixes are out of scope.'],
];

const inquireAbout = name => () => {
  trackEvent('Offer', 'Inquiry', name);
  window.dispatchEvent(new CustomEvent('jbr:offer-inquiry', { detail: name }));
};

export default function Offers() {
  return (
    <section id="offers" className="journal-section home-offers" aria-labelledby="offers-title">
      <div className="journal-shell">
        <h2 id="offers-title">Ways to start</h2>
        <div className="home-offer-grid">
          {offers.map(([id, name, summary]) => (
            <article key={id} id={id}>
              <h3>{name}</h3>
              <p>{summary}</p>
              <a className="journal-link" href="#contact" onClick={inquireAbout(name)}>
                Ask about {name}
              </a>
            </article>
          ))}
        </div>
        <p className="engagements-terms">Contracts and nondisclosure agreements are available where needed.</p>
        <p id="services" className="engagements-more">
          I also take on Playwright and CI automation, AI coding-agent evaluation, k6 load testing, AWS testing and ongoing pipeline tuning.{' '}
          <a href="#contact">Ask about other work</a>
        </p>
      </div>
    </section>
  );
}
