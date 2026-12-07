import { readdir, readFile, lstat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist', 'work');
const accepted = /\.(?:html|svg|css|js|png|webp|jpe?g)$/i;
const rules = [
  ['raw explorer model', /web-model-data|data-node-id\s*=/i],
  ['implementation path or API route', /(?:\/api\/|(?:backend|frontend)\/routes\/|(?:file:\/\/|\/Users\/|\/home\/))/i],
  // Link to an approved public artifact instead of a source repository by default.
  ['direct GitHub repository URL', /https?:\/\/(?:www\.)?github\.com\/[\w.-]+\/[\w.-]+/i],
  ['possible private credential', /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}|(?:postgres(?:ql)?|redis|mongodb):\/\/[^\s<>]+:[^\s<>]+@/i],
];
let count = 0;
const problems = [];
async function walk(dir) {
  for (const name of await readdir(dir)) {
    const path = join(dir, name);
    const rel = relative(root, path);
    const stat = await lstat(path);
    if (stat.isDirectory() && !name.startsWith('.')) await walk(path);
    else if (!stat.isFile() || name.startsWith('.') || !accepted.test(name)) problems.push(rel + ': unexpected artifact');
    else {
      count++;
      if (/\.(?:html|svg|css|js)$/i.test(name)) {
        const text = await readFile(path, 'utf8');
        for (const [kind, pattern] of rules) if (pattern.test(text)) problems.push(rel + ': ' + kind);
      }
    }
  }
}
try {
  await walk(root);
  if (!count) throw new Error('No work samples in build output');
  if (problems.length) { for (const problem of problems) console.error(problem); process.exitCode = 1; }
  else console.log('Public case-study artifact check passed (' + count + ' files).');
} catch (error) {
  console.error('Public case-study artifact check could not run: ' + (error.code ?? error.message));
  process.exitCode = 1;
}
