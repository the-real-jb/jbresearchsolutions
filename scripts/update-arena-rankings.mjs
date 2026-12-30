// Fetches Arena's current agent leaderboard into docs/research/arena-rankings.json.
// Run scripts/render-model-guide.mjs afterwards. Uses the CC BY 4.0 dataset, not arena.ai pages.
import { readFile, writeFile } from 'node:fs/promises';

const file = new URL('../docs/research/arena-rankings.json', import.meta.url);
const snapshot = JSON.parse(await readFile(file, 'utf8'));
const { dataset, config, split, category } = snapshot;
const query = new URLSearchParams({ dataset, config, split, offset: 0, length: 100 });
const response = await fetch(`https://datasets-server.huggingface.co/rows?${query}`);
if (!response.ok) throw new Error(`Arena dataset request failed: HTTP ${response.status}`);
const { rows: items, num_rows_total: total } = await response.json();
if (!items.length || items.length !== total) throw new Error(`Expected every row in one page, got ${items.length} of ${total}`);

const source = items.map(item => item.row).filter(row => row.category === category).sort((a, b) => a.rank - b.rank);
const dates = new Set(source.map(row => row.leaderboard_publish_date));
if (dates.size !== 1) throw new Error(`Expected one publish date, got ${[...dates].join(', ')}`);

const round = value => {
  if (!Number.isFinite(value)) throw new Error('Arena row has no numeric score');
  return Number(value.toFixed(4));
};
snapshot.published = [...dates][0];
snapshot.retrieved = new Date().toISOString().slice(0, 10);
snapshot.rows = source.map(row => ({
  rank: row.rank,
  model_name: row.model_name,
  score: round(row.score),
  score_ci_lower: round(row.score_ci_lower),
  score_ci_upper: round(row.score_ci_upper),
  session_count: row.session_count,
}));
await writeFile(file, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Arena rankings published ${snapshot.published}: ${snapshot.rows.length} rows.`);
