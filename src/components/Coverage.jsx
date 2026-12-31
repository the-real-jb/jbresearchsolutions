const areas = [
  ['Site and release pipeline', 'Both audited, so fixes land where delays start.'],
  ['Documentation', 'Updated with every change.'],
  ['Release and tracking', 'A second agent team handles issues and CI checks.'],
  ['Add-ons', 'Webhooks, connectors, skills and personas that fit your tools.'],
  ['Servers', 'Remote changes over locked-down SSH, with your approval.'],
];

export default function Coverage() {
  return (
    <section id="covers" className="journal-section home-covers" aria-labelledby="covers-title">
      <div className="journal-shell">
        <div>
          <h2 id="covers-title">It looks past the page your customers see</h2>
          <p>Slow builds, manual releases and stale docs cost time too.</p>
        </div>
        <ul role="list">
          {areas.map(([name, detail]) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
