import * as code from '../public/work/proofs.js';
import { worktreeDiagram } from './render-worktrees.mjs';

const { chart, curve, outcome, place, profit, proofs, x, y } = code;
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const startPrice = 130;

// Claims and their sources: docs/research/work-proofs-sources.md.
const entries = [
  {
    id: 'gate',
    title: 'A safety check has to fail closed',
    text: [
      'The check compares a $1,000 order with the buying power in the account. Corrupt data (NaN) passed, because NaN &lt; 1,000 is false.',
      'Now anything that is not a real number is blocked. 31 tests failed before the fix and passed after it.',
    ],
    link: ['/work/execution-risk-review/', 'Read the full risk review'],
    sides: [['Before', ['gateBefore']], ['After', ['gateAfter']]],
  },
  {
    id: 'risk',
    title: 'The price of a trade is not its risk',
    text: [
      'The platform took the $50 paid as the most a trade could lose. Sell two calls against one bought and the loss has no limit.',
      'Now it works out the payoff at every strike and blocks a trade it cannot bound. 25 tests failed before the fix and none after.',
    ],
    link: ['/work/execution-risk-review/', 'Read the full risk review'],
    sides: [['Before', ['maxLossBefore']], ['After', ['maxLossAfter', 'payoff']]],
  },
  {
    id: 'merge',
    title: 'Two passing changes can still break the build',
    text: [
      'One branch used a dashboard card and another deleted it. Each passed alone. Merged, they broke the build for more than three hours.',
      'It was the second time. Now every merge is built, and a missing file fails the build.',
    ],
    link: ['/work/agentic-sdlc/', 'Read how the agents work together'],
    sides: [['Checks on each change', ['checkEach']], ['Build after the merge', ['checkMerged']]],
  },
];

const gates = [
  ['Backend tests', '2,555 passed, 53 skipped, 11 known failures'],
  ['Frontend tests', '753 passed'],
  ['Browser tests', '153 passed'],
  ['Build after every merge', 'Added after two broken builds'],
  ['Every file ships in the release', 'Added after a failed deploy'],
  ['Every position can be closed', 'Added after a bug reached staging'],
  ['Every agent has the same rules', 'Fails if any copy differs'],
];

function control(id) {
  const { legend, options, selected } = proofs[id];
  return `<fieldset data-control hidden>
            <legend>${legend}</legend>
            ${options.map(([value, label]) => `<label><input type="radio" name="proof-${id}" value="${value}"${value === selected ? ' checked' : ''}> <span>${label}</span></label>`).join('\n            ')}
          </fieldset>`;
}

function payoffChart(legs) {
  const profits = [1000, 0, -1000, -2000];
  return `<figure class="proof-chart">
          <figcaption>Profit or loss when the options expire</figcaption>
          <div class="proof-plot" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              ${profits.map(value => `<line${value ? '' : ' class="zero"'} x1="0" x2="100" y1="${y(value).toFixed(2)}" y2="${y(value).toFixed(2)}"/>`).join('')}
              <polyline points="${curve(legs)}"/>
            </svg>
            ${profits.map(value => `<span class="plot-y" style="top:${y(value).toFixed(2)}%">${code.dollars(value)}</span>`).join('')}
            ${[90, 100, 110, 120, 130, 140].map(price => `<span class="plot-x" style="left:${x(price)}%">$${price}</span>`).join('')}
            <span class="plot-marker" data-marker style="${place(startPrice, profit(legs, startPrice))}"></span>
          </div>
          <label data-control hidden><span>Stock price at expiry</span> <input type="range" min="${chart.minPrice}" max="${chart.maxPrice}" value="${startPrice}" aria-valuetext="${outcome(legs, startPrice)}"></label>
          <p data-outcome>${outcome(legs, startPrice)}</p>
        </figure>`;
}

const listing = (label, names) => `<pre tabindex="0" role="region" aria-label="Code: ${label.toLowerCase()}"><code>${escape(names.map(name => code[name].toString()).join('\n\n'))}</code></pre>`;

function renderProof({ id, title, text, link, sides }) {
  const { options, run, selected } = proofs[id];
  const value = options.find(([option]) => option === selected)[2];
  const results = run(value);
  return `<article class="proof" id="proof-${id}" data-proof="${id}"${results[0] !== results[1] ? ' data-disagree' : ''} aria-labelledby="proof-${id}-title">
        <h3 id="proof-${id}-title">${title}</h3>
        <p class="proof-text">${text[0]}</p>
        <div class="proof-text">
          <p>${text[1]}</p>
          <a class="journal-link" href="${link[0]}">${link[1]}</a>
        </div>
        ${control(id)}
        ${sides.map(([label, names], index) => `<div class="proof-side">
          <p class="proof-result"><span>${label}<span data-verdict>${code.verdicts(results)[index]}</span></span> <output data-result aria-label="${label}">${results[index]}</output></p>
          ${listing(label, names)}
        </div>`).join('\n        ')}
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
      <div class="gates-intro">
        <h2 id="gates-title">How my agentic SDLC works</h2>
        <div>
          <p>SDLC is the software development life cycle: plan, build, test, review, release, maintain. Agentic means AI agents take defined jobs in that chain, under rules I set. Every change has to get past the checks below, and I approve each production release.</p>
          <a class="journal-link" href="/guides/agentic-sdlc/">Read the full explanation</a>
        </div>
      </div>
      ${worktreeDiagram}
      <dl>
        ${gates.map(([name, record]) => `<div><dt>${name}</dt><dd>${record}</dd></div>`).join('\n        ')}
        <div class="gate-human" data-human-approval><dt>My approval</dt><dd>Required for every production release</dd></div>
      </dl>
      <p class="gates-limit">Counts are from the December 30, 2026 run on the integration branch. The first two fixes above are there too, not yet released. Paper trading only.</p>
    </div>
  </section>`;
