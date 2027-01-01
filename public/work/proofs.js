// The work page prints these functions as they are written here, so the code a
// visitor reads is the code that runs. scripts/render-proofs.mjs does the printing.
export function gateBefore(funds, cost) {
  if (funds < cost) return 'Blocked';
  return 'Passed';
}

export function gateAfter(funds, cost) {
  if (!Number.isFinite(funds)) {
    return 'Blocked';
  }
  if (funds < cost) return 'Blocked';
  return 'Passed';
}

export function maxLossBefore(legs, debit) {
  return debit * 100;
}

export function maxLossAfter(legs, debit) {
  let netCalls = 0;
  for (const leg of legs) {
    netCalls += leg.units;
  }
  if (netCalls < 0) return Infinity;

  let worst = payoff(legs, 0);
  for (const { strike } of legs) {
    const value = payoff(legs, strike);
    worst = Math.min(worst, value);
  }
  return (debit - worst) * 100;
}

export function payoff(legs, price) {
  let total = 0;
  for (const leg of legs) {
    const value = price - leg.strike;
    if (value > 0) {
      total += leg.units * value;
    }
  }
  return total;
}

export function build(files) {
  for (const name in files) {
    for (const needed of files[name]) {
      if (!(needed in files)) {
        return 'Fails';
      }
    }
  }
  return 'Builds';
}

export function checkEach(base, changes) {
  for (const change of changes) {
    const result = build(change(base));
    if (result === 'Fails') {
      return result;
    }
  }
  return 'Builds';
}

export function checkMerged(base, changes) {
  let files = base;
  for (const change of changes) {
    files = change(files);
  }
  return build(files);
}

export const orderCost = 1000;
export const debit = 0.5;
const long = { units: 1, strike: 100 };
const base = { dashboard: [], card: [] };
const useCard = files => ({ ...files, dashboard: ['card'] });
const deleteCard = ({ card, ...files }) => files;

export const dollars = value => value === Infinity ? 'Unlimited'
  : `${value < 0 ? '-' : ''}$${Math.abs(value).toLocaleString('en-US')}`;
export const profit = (legs, price) => (payoff(legs, price) - debit) * 100;

// Each option gives the two results and says whether the first one was wrong.
export const proofs = {
  gate: {
    legend: 'Buying power reported by the account',
    selected: 'nan',
    options: [['enough', '$5,000', 5000], ['short', '$400', 400], ['nan', 'NaN (corrupt)', NaN]],
    run: value => [gateBefore(value, orderCost), gateAfter(value, orderCost)],
  },
  risk: {
    legend: 'Buy one call at 100, then',
    selected: 'ratio',
    options: [
      ['spread', 'sell one at 110', [long, { units: -1, strike: 110 }]],
      ['ratio', 'sell two at 110', [long, { units: -2, strike: 110 }]],
    ],
    run: legs => [maxLossBefore(legs, debit), maxLossAfter(legs, debit)].map(dollars),
  },
  merge: {
    legend: 'Merge',
    selected: 'both',
    options: [
      ['a', 'A: dashboard uses the card', [useCard]],
      ['b', 'B: delete the card', [deleteCard]],
      ['both', 'Both', [useCard, deleteCard]],
    ],
    run: changes => [checkEach(base, changes), checkMerged(base, changes)],
  },
};

export const chart = { width: 400, height: 230, left: 62, right: 24, top: 14, bottom: 34, minPrice: 90, maxPrice: 140, minProfit: -2100, maxProfit: 1100 };
export const x = price => chart.left + (price - chart.minPrice) / (chart.maxPrice - chart.minPrice) * (chart.width - chart.left - chart.right);
export const y = value => chart.top + (chart.maxProfit - value) / (chart.maxProfit - chart.minProfit) * (chart.height - chart.top - chart.bottom);
export const curve = legs => [chart.minPrice, 100, 110, chart.maxPrice]
  .map(price => `${x(price).toFixed(1)},${y(profit(legs, price)).toFixed(1)}`).join(' ');
export const verdicts = ([first, second]) => first === second ? ['', ''] : [' (wrong)', ' (right)'];
export const outcome = (legs, price) => {
  const value = profit(legs, price);
  return `Stock at $${price}: this trade ${value < 0 ? 'loses' : 'makes'} ${dollars(Math.abs(value))}.`;
};

function connect(root) {
  const proof = proofs[root.dataset.proof];
  const outputs = root.querySelectorAll('output[data-result]');
  const slider = root.querySelector('input[type="range"]');
  function update() {
    const chosen = root.querySelector('input[type="radio"]:checked').value;
    const value = proof.options.find(([id]) => id === chosen)[2];
    const results = proof.run(value);
    outputs.forEach((output, index) => { output.textContent = results[index]; });
    verdicts(results).forEach((verdict, index) => { root.querySelectorAll('[data-verdict]')[index].textContent = verdict; });
    root.toggleAttribute('data-disagree', results[0] !== results[1]);
    if (!slider) return;
    const price = Number(slider.value);
    root.querySelector('polyline').setAttribute('points', curve(value));
    const marker = root.querySelector('circle');
    marker.setAttribute('cx', x(price));
    marker.setAttribute('cy', y(profit(value, price)));
    root.querySelector('[data-outcome]').textContent = outcome(value, price);
    slider.setAttribute('aria-valuetext', outcome(value, price));
  }
  root.addEventListener('input', update);
  root.querySelectorAll('[data-control]').forEach(control => { control.hidden = false; });
  // A reload can restore an earlier choice.
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-proof]').forEach(connect);
