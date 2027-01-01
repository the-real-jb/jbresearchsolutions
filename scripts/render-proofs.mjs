import * as code from '../public/work/proofs.js';

const { chart, curve, outcome, profit, proofs, x, y } = code;
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const startPrice = 130;

// Claims and their sources: docs/research/work-proofs-sources.md.
const entries = [
  {
    id: 'gate',
    title: 'A safety check has to fail closed',
    text: [
      'Before an order goes out, a check compares its $1,000 cost with the buying power in the account. When the account data was corrupt, the check passed. Any comparison with NaN is false, so the line that should block the order never ran.',
      'The same change rejects prices and quantities that are not real numbers. 31 tests failed before the fix and passed after it.',
    ],
    link: ['/work/execution-risk-review/', 'Read the full risk review'],
    sides: [['Before', ['gateBefore']], ['After', ['gateAfter']]],
  },
  {
    id: 'risk',
    title: 'The price of a trade is not its risk',
    text: [
      'The platform treated the $50 paid for an options trade as the most it could lose. That holds when every call sold is covered by one bought. Sell two against one and the loss has no limit, but the check still said $50.',
      'The fix works out the payoff at every strike and blocks a trade it cannot bound. 25 tests failed before the fix. The full backend suite then finished with 2,082 passed and none failed.',
    ],
    link: ['/work/execution-risk-review/', 'Read the full risk review'],
    sides: [['Before', ['maxLossBefore']], ['After', ['maxLossAfter', 'payoff']]],
  },
  {
    id: 'merge',
    title: 'Two passing changes can still break the build',
    text: [
      'One branch started using a dashboard card. Another deleted it. Each passed its own checks, and together they left the shared branch unable to build for more than three hours. No check failed, because none ran on the combined code.',
      'It had happened once before in the backend. Now every merge triggers a build of the result, so the break shows up on the merge that caused it.',
    ],
    link: ['/work/agentic-sdlc/', 'Read how the agents work together'],
    sides: [['Checks on each change', ['checkEach']], ['Build after the merge', ['checkMerged', 'build']]],
  },
];

const gates = [
  ['Backend tests', 'Wrong pricing, risk or order handling', '2,555 passed, 53 skipped, 11 marked as known failures'],
  ['Frontend tests', 'Components that show the wrong state', '753 passed'],
  ['Browser tests', 'Pages that load but do not work', '153 passed across three suites'],
  ['Build after every merge', 'Changes that pass alone and break together', 'Added after it happened twice'],
  ['Release image check', 'Source files missing from the deployed image', 'Added after a deploy failed with every check passing'],
  ['Closing a position', 'A trade the user can open but not close', 'Moved into CI after one reached staging'],
  ['Agent instructions', 'One coding tool working from older rules than the others', 'CI regenerates every copy and fails on a difference'],
];

function control(id) {
  const { legend, options, selected } = proofs[id];
  return `<fieldset data-control hidden>
            <legend>${legend}</legend>
            ${options.map(([value, label]) => `<label><input type="radio" name="proof-${id}" value="${value}"${value === selected ? ' checked' : ''}> <span>${label}</span></label>`).join('\n            ')}
          </fieldset>`;
}

function payoffChart(legs) {
  const line = value => `x1="${chart.left}" x2="${chart.width - chart.right}" y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}"`;
  return `<figure class="proof-chart">
          <figcaption>Profit or loss when the options expire</figcaption>
          <svg viewBox="0 0 ${chart.width} ${chart.height}" aria-hidden="true">
            ${[1000, 0, -1000, -2000].map(value => `<line class="${value ? 'grid' : 'zero'}" ${line(value)}/><text x="${chart.left - 8}" y="${(y(value) + 4).toFixed(1)}" text-anchor="end">${code.dollars(value)}</text>`).join('\n            ')}
            ${[90, 100, 110, 120, 130, 140].map(price => `<text x="${x(price).toFixed(1)}" y="${chart.height - 10}" text-anchor="middle">$${price}</text>`).join('')}
            <polyline points="${curve(legs)}"/>
            <circle cx="${x(startPrice)}" cy="${y(profit(legs, startPrice))}" r="6"/>
          </svg>
          <label data-control hidden><span>Stock price at expiry</span> <input type="range" min="${chart.minPrice}" max="${chart.maxPrice}" value="${startPrice}" aria-valuetext="${outcome(legs, startPrice)}"></label>
          <p data-outcome>${outcome(legs, startPrice)}</p>
        </figure>`;
}

function renderProof({ id, title, text, link, sides }) {
  const { options, run, selected } = proofs[id];
  const value = options.find(([option]) => option === selected)[2];
  const results = run(value);
  return `<article class="proof" id="proof-${id}" data-proof="${id}"${results[0] !== results[1] ? ' data-disagree' : ''} aria-labelledby="proof-${id}-title">
        <div class="proof-text">
          <h3 id="proof-${id}-title">${title}</h3>
          ${text.map(paragraph => `<p>${paragraph}</p>`).join('\n          ')}
          <a class="journal-link" href="${link[0]}">${link[1]}</a>
        </div>
        <div class="proof-run">
          ${control(id)}
          <div class="proof-sides">
          ${sides.map(([label, names], index) => `<div>
            <p class="proof-result"><span>${label}<span data-verdict>${code.verdicts(results)[index]}</span></span> <output data-result aria-label="${label}">${results[index]}</output></p>
            <pre tabindex="0" role="region" aria-label="Code: ${label.toLowerCase()}"><code>${escape(names.map(name => code[name].toString()).join('\n\n'))}</code></pre>
          </div>`).join('\n          ')}
          </div>
        </div>
        ${id === 'risk' ? payoffChart(value) : ''}
      </article>`;
}

export const renderProofs = () => `<section class="proofs" aria-labelledby="proofs-title">
    <div class="journal-shell">
      <h2 id="proofs-title">Three real defects, before and after the fix</h2>
      <p class="proofs-note">Change an input and both versions run again in your browser. The platform's code is private, so these are small JavaScript rebuilds of the same logic.</p>
      ${entries.map(renderProof).join('\n      ')}
    </div>
  </section>
  <section class="gates" aria-labelledby="gates-title">
    <div class="journal-shell">
      <h2 id="gates-title">What a change has to get past</h2>
      <p class="proofs-note">AI agents write code here, so the checks carry the weight. Several exist because something got through without them.</p>
      <table>
        <thead><tr><th scope="col">Check</th><th scope="col">What it stops</th><th scope="col">Record</th></tr></thead>
        <tbody>
        ${gates.map(([name, stops, record]) => `<tr><th scope="row">${name}</th><td>${stops}</td><td>${record}</td></tr>`).join('\n        ')}
        <tr class="gate-human" data-human-approval><th scope="row">My approval</th><td>An agent releasing its own work</td><td>Required for every production release</td></tr>
        </tbody>
      </table>
      <p class="gates-limit">Test counts are from the December 30, 2026 regression run on the integration branch, which is ahead of production. The first two fixes above are on that branch and not yet released. The platform trades on a paper account only.</p>
    </div>
  </section>`;
