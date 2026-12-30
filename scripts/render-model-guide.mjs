import { readFile, writeFile } from 'node:fs/promises';
import { seam, siteFooter, siteHeader } from './render-site-chrome.mjs';

const catalog = JSON.parse(await readFile(new URL('../docs/research/model-catalog.json', import.meta.url), 'utf8'));
const arena = JSON.parse(await readFile(new URL('../docs/research/arena-rankings.json', import.meta.url), 'utf8'));
const output = new URL('../public/guides/model-routing/index.html', import.meta.url);
const { models, generated, hermes_source, role_recommendations: roles,
  documentation_delegation_examples: examples } = catalog;

const providers = {
  anthropic: 'Anthropic',
  'openai-codex': 'OpenAI Codex',
  copilot: 'GitHub Copilot',
  'opencode-go': 'OpenCode Go',
  gemini: 'Google Gemini',
};
const jobs = {
  orchestrator: 'Route tasks and coordinate handoffs.',
  scout: 'Find relevant files and evidence.',
  'analyst/BA': 'Turn findings into requirements.',
  architect: 'Compare designs and plan changes.',
  coder: 'Implement and test scoped changes.',
  qa: 'Independently check behavior and evidence.',
  docs: 'Write and maintain documentation.',
};

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const priceLabel = `Vendor list price, ${escape(generated)}`;
const prose = text => escape(text) + (/\$\d|\b\d+(?:\.\d+)?x (?:output|Haiku)|\b\d+% less on typical workloads/.test(text)
  ? ` <small class="guide-detail">(${priceLabel})</small>` : '');
const rowId = (provider, id) => `model-${provider}-${id}`;
const findModel = ({ provider, model }) => {
  const row = models.find(item => item.provider === provider && item.id === model);
  if (!row) throw new Error(`Catalog pairing missing: ${provider}/${model}`);
  return row;
};
const listingLabels = {
  'account-discovered': 'Account-discovered',
  'vendor-listed': 'Not in the Hermes list checked',
};
const listingLabel = row => listingLabels[row.hermes_listing]
  ? `<small class="guide-detail">${listingLabels[row.hermes_listing]}</small>` : '';
const pairing = choice => {
  const row = findModel(choice);
  return `<a href="#${escape(rowId(row.provider, row.id))}"><code>${escape(row.id)}</code></a> · ${escape(providers[row.provider])}${listingLabel(row)}`;
};

function table(label, idPrefix, headers, rows, retiringRows = []) {
  const hintId = `${escape(idPrefix)}-scroll`;
  const retiringId = `${escape(idPrefix)}-retiring`;
  const retiringGroup = retiringRows.length ? `
          <tbody aria-labelledby="${retiringId}">
            <tr><th id="${retiringId}" scope="rowgroup" colspan="${headers.length}">Superseded or retiring</th></tr>
            ${retiringRows.join('\n            ')}
          </tbody>` : '';
  return `<p class="guide-detail guide-scroll-hint" id="${hintId}">Scroll sideways for more columns.</p>
      <div class="guide-table-region" role="region" tabindex="0" aria-label="${escape(label)}" aria-describedby="${hintId}">
        <table>
          <caption>${escape(label)}</caption>
          <thead><tr>${headers.map(header => `<th scope="col">${escape(header)}</th>`).join('')}</tr></thead>
          <tbody>
            ${rows.join('\n            ')}
          </tbody>${retiringGroup}
        </table>
      </div>`;
}

function recommendedProfiles(row) {
  const exact = roles.filter(role => [role.primary, role.fallback].some(choice => findModel(choice) === row));
  const byTier = roles.filter(role => [role.primary, role.fallback].some(choice => findModel(choice).tier === row.tier));
  // Coding specialists have no exact tier match in the profile pairings.
  const matches = exact.length ? exact : row.tier === 'code-specialized' ? roles.filter(role => role.role === 'coder') : byTier;
  return matches.length ? escape(matches.map(role => role.role).join(', ')) : 'No default recommendation';
}

const sourceNames = {
  'docs.anthropic.com/en/docs/about-claude/model-deprecations': 'Anthropic model deprecations',
  'docs.anthropic.com/en/docs/about-claude/models/overview': 'Anthropic models overview',
  'platform.claude.com/docs/en/about-claude/pricing': 'Anthropic pricing',
  'www.anthropic.com/claude-opus-5-6-and-sonnet-5-6': 'Anthropic Opus 5.6 and Sonnet 5.6 announcement',
  'docs.github.com/en/copilot/reference/ai-models/model-comparison': 'GitHub Copilot model comparison',
  'docs.github.com/en/copilot/reference/ai-models/supported-models': 'GitHub Copilot supported models',
  'github.blog/changelog/2026-11-13-upcoming-deprecation-of-selected-github-copilot-models-in-december': 'GitHub Copilot December deprecations',
  'opencode.ai/console/models': 'OpenCode model list',
  'opencode.ai/docs/go': 'OpenCode Go docs',
  'aistudio.google.com/docs/choosing-a-model': 'Google AI Studio model selection',
  'aistudio.google.com/docs/models/gemini-4-hydrogen': 'Google AI Studio Gemini 4 Hydrogen',
  'aistudio.google.com/docs/pricing': 'Google AI Studio pricing',
  'aistudio.google.com/docs/whats-new-gemini-helium': 'Google AI Studio Gemini Helium guide',
  'aistudio.google.com/docs/models': 'Google AI Studio model catalog',
  'docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model': 'Google Cloud Gemini model selection',
  'docs.cloud.google.com/gemini/platform/models/guides/gemini-4-neon': 'Google Cloud Gemini 4 Neon guide',
  'developers.openai.com/api/docs/models': 'OpenAI API model catalog',
  'learn.chatgpt.com/docs/models': 'OpenAI Codex models',
  'platform.minimax.io/docs/guides/pricing-paygo': 'MiniMax pricing',
  'www.kimi.com/en/blog/kimi-k3-2-flash': 'Moonshot Kimi K3.2 Flash announcement',
};

function sourceName(url) {
  const path = url.pathname.replace(/\/+$/, '');
  const segment = path.split('/').at(-1);
  return sourceNames[`${url.hostname}${path}`] ?? [url.hostname, segment].filter(Boolean).join(' ');
}

function sources(entries, context, { noopener = false } = {}) {
  const urls = [...new Set(entries)].flatMap(source => {
    const url = URL.parse(source);
    return url && ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? [url] : [];
  });
  if (!urls.length) throw new Error(`No public source for ${context}`);
  const rel = noopener ? ' rel="noopener"' : '';
  return `<ul class="guide-sources">${urls.map(url =>
    `<li><a href="${escape(url.href)}"${rel}>${escape(sourceName(url))}</a></li>`).join('')}</ul>`;
}

// Match on the whole name only. Previews, contributor tiers and dated builds may be different models.
const arenaKey = name => name.toLowerCase().replace(/[ .]/g, '-');
const arenaRows = Map.groupBy(arena.rows.map(row => {
  const [, name, effort] = row.model_name.match(/^(.*?)(?: \((.+)\))?$/);
  return { ...row, name, effort };
}), row => arenaKey(row.name));

function arenaRanking(row) {
  const entries = arenaRows.get(arenaKey(row.id));
  if (!entries) return 'No match in this snapshot';
  return `<ul class="guide-sources">${entries.map(({ effort, rank, score, score_ci_lower: low, score_ci_upper: high }) => {
    const label = effort ? `${effort[0].toUpperCase()}${effort.slice(1)}: rank` : 'Rank';
    return `<li>${escape(label)} ${rank} of ${arena.rows.length}, score ${score.toFixed(3)} (${low.toFixed(3)} to ${high.toFixed(3)})</li>`;
  }).join('')}</ul>`;
}

function modelRow(row) {
  const first = `<tr id="${escape(rowId(row.provider, row.id))}"><th scope="row"><code>${escape(row.id)}</code>${listingLabel(row)}</th><td>${escape(row.tier)}</td>`;
  if (['hermes-source-only', 'unverified'].includes(row.confidence)) {
    return `${first}<td colspan="4"><span class="guide-catalog-only">Hermes catalog only</span></td><td>${arenaRanking(row)}</td></tr>`;
  }
  if (row.confidence !== 'verified-vendor') throw new Error(`Unexpected model confidence: ${row.confidence}`);

  const context = row.context_window ? `<small class="guide-detail">Context: ${escape(row.context_window)}</small>` : '';
  const price = row.pricing_usd_per_mtok_in_out?.match(/^(?:from )?\d+(?:\.\d+)? \/ \d+(?:\.\d+)?\b/)?.[0];
  const priceDetail = price ? `<small class="guide-detail">${priceLabel}: ${escape(price)} USD per million input / output tokens</small>` : '';
  const weakness = row.weaknesses || 'No vendor tradeoff statement';
  const tradeoff = priceDetail ? escape(weakness) : prose(weakness);
  return `${first}<td>${row.strengths ? prose(row.strengths) : 'No vendor strength statement; see tradeoff and sources'}${context}</td><td>${tradeoff}${priceDetail}</td><td>${recommendedProfiles(row)}</td><td>${sources(row.sources, `${row.provider}/${row.id}`)}</td><td>${arenaRanking(row)}</td></tr>`;
}

const profiles = table('Recommended profile pairings', 'model-guide-profiles',
  ['Profile', 'Job', 'Primary', 'Fallback', 'Why'], roles.map(role => {
    if (!jobs[role.role] || role.primary.provider === role.fallback.provider) {
      throw new Error(`Profile needs a job and a cross-provider fallback: ${role.role}`);
    }
    return `<tr><th scope="row">${escape(role.role)}</th><td>${escape(jobs[role.role])}</td><td>${pairing(role.primary)}</td><td>${pairing(role.fallback)}</td><td>${prose(role.rationale)}</td></tr>`;
  }));

const cards = examples.map(example => `<article class="guide-example">
          <h3>${escape(example.task)}</h3>
          <dl>
            <dt>Send it to</dt><dd>${pairing(example.recommended)}</dd>
            <dt>Alternative</dt><dd>${pairing(example.alternative)}</dd>
            <dt>Why</dt><dd>${prose(example.why)}</dd>
            <dt>What you give up</dt><dd>${prose(example.give_up)}</dd>${example.sources?.length ? `
            <dt>Sources</dt><dd>${sources(example.sources, example.task, { noopener: true })}</dd>` : ''}
          </dl>
        </article>`).join('\n        ');

const providerSections = Object.entries(providers).map(([slug, name]) => {
  const rows = models.filter(model => model.provider === slug);
  const current = rows.filter(model => model.superseded !== true).map(modelRow);
  const retiring = rows.filter(model => model.superseded === true).map(modelRow);
  return `<section id="${slug}" class="guide-provider" tabindex="-1">
        <h3>${name}</h3>
        ${table(`${name} model catalog`, `provider-${slug}`, ['Model ID', 'Tier', 'Good at', 'Tradeoff', 'Typical profiles (recommendation)', 'Source', 'Arena agent ranking'], current, retiring)}
      </section>`;
}).join('\n      ');

const html = `<!doctype html>
<!-- Generated by scripts/render-model-guide.mjs. Do not edit directly. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f2f3f7">
  <meta name="color-scheme" content="light dark">
  <link rel="preload" href="/fonts/archivo-latin-v1.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/body-v1.woff2" as="font" type="font/woff2" crossorigin>
  <title>Which model for which job | JB Research Solutions</title>
  <meta name="description" content="Choose models for Hermes Agent profiles, see worked documentation examples, and compare the model catalogs of five providers.">
  <link rel="canonical" href="https://jbresearchsolutions.com/guides/model-routing/">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="stylesheet" href="/journal.css">
  <script src="/theme.js"></script>
  <link rel="stylesheet" href="/work/case-study.css">
  <link rel="stylesheet" href="/guides/guides.css">
  <link rel="stylesheet" href="/guides/model-routing/guide.css">
</head>
<body class="case-page model-guide">
${siteHeader('/guides/model-routing/')}
  <main>
    <h1>Which model for which job</h1>
    <p class="lead">Delegation lets each agent run on the model suited to its job. The right choice trades depth, speed, cost, and independence.</p>
    <nav class="guide-nav" aria-label="Guide sections">
      <a class="journal-link" href="#choose">How to choose</a>
      <a class="journal-link" href="#profiles">Profiles</a>
      <a class="journal-link" href="#documentation">Documentation examples</a>
      <a class="journal-link" href="#providers">Provider catalogs</a>
    </nav>

    <section id="choose" tabindex="-1">
      <h2>How to choose</h2>
      <ul class="lifecycle-steps">
        <li>Match depth to blast radius. Use more reasoning when a mistake would be costly or hard to undo.</li>
        <li>For high-volume work, use the cheapest model that reliably passes your checks.</li>
        <li>Give the reviewer a different model family from the author.</li>
        <li>Set a fallback from a different provider.</li>
      </ul>
    </section>

    <section id="profiles" tabindex="-1">
      <h2>Profiles and the models they use</h2>
      <p>These are recommendations, not a live configuration. Start here and test each pairing on your own work.</p>
      <p class="guide-detail">On narrow screens, scroll the tables sideways. You can also focus a table region and use the arrow keys.</p>
      ${profiles}
    </section>

    <section id="documentation" tabindex="-1">
      <h2>Delegating documentation: worked examples</h2>
      <div class="guide-examples">
        ${cards}
      </div>
    </section>

    <section id="providers" tabindex="-1">
      <h2>Every model, by provider</h2>
      <p>Availability depends on your account plan. Hermes discovers the GitHub Copilot and Google Gemini lists live; both can vary by account and Hermes version. OpenCode Go's live list can be wider than its static list. Codex entries marked “Account-discovered” depend on what Codex reports for your account. Entries marked “Not in the Hermes list checked” were added from vendor pages after that list was read, so your Hermes version may not offer them yet.</p>
      <p>“Hermes catalog only” means this guide makes no vendor-verified strength claim for that entry. Typical profiles are suggestions based on the pairings above and model tier. List prices can change. See the <a href="https://hermes-agent.nousresearch.com/docs">Hermes Agent docs</a> for other providers.</p>
      <div role="note" aria-label="About the Arena rankings">
        <p>The “Arena agent ranking” column shows how models placed on Arena's agent leaderboard, published <time datetime="${escape(arena.published)}">${escape(arena.published)}</time>. Arena estimates how much each model improves real agent sessions. Zero is Arena's baseline, higher is better, and the range in brackets is a 95% confidence interval. The word before the rank is the setting Arena tested. These rankings do not set the recommendations in this guide.</p>
        <p>A model gets a ranking only when its name matches Arena's exactly. Arena did not test each provider's setup, so your results can differ. Source: <a href="${escape(arena.dataset_url)}">Arena leaderboard dataset</a>, used under <a href="${escape(arena.license_url)}">CC BY 4.0</a>, with scores rounded and names matched to this catalog. Method: <a href="${escape(arena.methodology_url)}">How Arena scores agents</a>.</p>
      </div>
      <nav class="guide-nav" aria-label="Provider catalogs">
        ${Object.entries(providers).map(([slug, name]) => `<a class="journal-link" href="#${slug}">${name}</a>`).join('\n        ')}
      </nav>
      ${providerSections}
    </section>

    ${seam('Guides')}
    <footer class="guide-footer journal-close">
      <p>Catalog checked: <time datetime="${escape(generated)}">${escape(generated)}</time></p>
      <p>Model lists from Hermes Agent source, commit <code>${escape(hermes_source.commit)}</code>, read ${escape(hermes_source.checked)}</p>
      <div class="journal-actions">
        <a class="journal-button" href="/#contact">Plan your pipeline</a>
        <a class="journal-link" href="/">Back to home</a>
      </div>
    </footer>
  </main>
${siteFooter()}
</body>
</html>
`;

if (process.argv.includes('--check')) {
  const current = await readFile(output, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (current !== html) {
    console.error('Model guide is stale or missing. Run node scripts/render-model-guide.mjs.');
    process.exitCode = 1;
  } else {
    console.log('Model guide matches the catalog.');
  }
} else {
  await writeFile(output, html);
}
