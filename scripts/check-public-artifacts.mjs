import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { readdir, readFile, lstat } from 'node:fs/promises';
import { isIPv4 } from 'node:net';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// SHA-256 of private project identifiers; keep plaintext out of the repo.
export const PRIVATE_NAME_HASHES = new Set([
  'b7a55e2b4e47dc4fc27bd3af9c31e8ead2fd4d36594e878da16b18148b74a1df',
  'd57f2393acbb3bf139b431f4b09e89a838eff4acdbaa98af611d27d92ecdc46f',
  '86714b2ab0e52236eb3a65a9890ad0f793475e30abc530acbcd6b41913ebe0ba',
  '5486ace4ecd9cdfc2d9a65774366455a8a5cdf9325ff9f239006823ffef39f9a',
]);

export function containsPrivateName(text, deniedHashes) {
  const tokens = text.toLowerCase().match(/[a-z0-9_]+/g) ?? [];
  const isDenied = candidate => deniedHashes.has(createHash('sha256').update(candidate).digest('hex'));
  for (let start = 0; start < tokens.length; start++) {
    if (isDenied(tokens[start])) return true;
    for (let size = 2; size <= 4 && start + size <= tokens.length; size++) {
      const window = tokens.slice(start, start + size);
      if (isDenied(window.join('')) || isDenied(window.join('_'))) return true;
    }
  }
  return false;
}

export async function findPrivateNameProblems(buildRoot, deniedHashes) {
  const problems = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      // Symlinks are never followed, so report them instead of skipping what they point at.
      else if (entry.isSymbolicLink()) problems.push(relative(buildRoot, path) + ': unexpected symlink');
      else if (entry.isFile() && containsPrivateName(await readFile(path, 'utf8'), deniedHashes)) {
        problems.push(relative(buildRoot, path) + ': private name');
      }
    }
  }
  await walk(buildRoot);
  return problems;
}

const accepted = /\.(?:html|svg|css|js|png|webp|jpe?g)$/i;
const rules = [
  ['raw explorer model', /web-model-data|data-node-id\s*=/i],
  ['implementation path or API route', /(?:\/api\/|(?:backend|frontend)\/routes\/|(?:file:\/\/|\/Users\/|\/home\/))/i],
  // Link to an approved public artifact instead of a source repository by default.
  ['direct GitHub repository URL', /https?:\/\/(?:www\.)?github\.com\/[\w.-]+\/[\w.-]+/i],
  ['possible private credential', /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}|(?:postgres(?:ql)?|redis|mongodb):\/\/[^\s<>]+:[^\s<>]+@/i],
];

// Guides cite vendor and open-source docs, so two rules are narrowed there:
// API-route and backend/frontend-route paths are checked with external link
// targets removed, and only the owner's GitHub account counts as a repository
// link. Local paths and credentials are checked on the full text, as for work pages.
// Check only quoted href attributes on start tags, without matching text inside
// other attributes or comments. Other URL spellings stay in the scan.
const startTagOrComment = /<!--[\s\S]*?(?:-->|$)|<[a-z][\w:-]*(?=[ \t\n\f\r/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
const attribute = /([ \t\n\f\r]+)([^ \t\n\f\r"'<>/=]+)(?:[ \t\n\f\r]*=[ \t\n\f\r]*(?:"([^"]*)"|'([^']*)'|[^ \t\n\f\r"'<>`=]+))?/g;

function isExternalHttpHref(href) {
  if (!href || !/^https?:\/\//i.test(href)) return false;
  const url = URL.parse(href);
  if (!url?.hostname) return false;

  // WHATWG URL canonicalizes case, IPv6 and alternate IPv4 spellings.
  const host = url.hostname.replace(/\.$/, '');
  if (host === 'jbresearchsolutions.com' || host === 'www.jbresearchsolutions.com' || host === 'localhost'
    || host === '[::1]' || host === '[::]' || host.startsWith('[::ffff:') || host === '0.0.0.0') return false;
  if (!isIPv4(host)) return true;

  const [first, second] = host.split('.').map(Number);
  return !(first === 127 || first === 10 || (first === 192 && second === 168)
    || (first === 172 && second >= 16 && second <= 31));
}

function withoutExternalGuideHrefs(text) {
  return text.replace(startTagOrComment, tag => tag.startsWith('<!--') ? tag :
    tag.replace(attribute, (match, space, name, doubleQuoted, singleQuoted) =>
      name.toLowerCase() === 'href' && isExternalHttpHref(doubleQuoted ?? singleQuoted) ? `${space}href=""` : match));
}

const guideRules = [
  ['raw explorer model', rules[0][1]],
  ['implementation path or API route', /(?:file:\/\/|\/Users\/|\/home\/)/i],
  ['implementation path or API route', /(?:\/api\/|(?:backend|frontend)\/routes\/)/i, withoutExternalGuideHrefs],
  ['direct GitHub repository URL', /https?:\/\/(?:www\.)?github\.com\/the-real-jb\/[\w.-]+/i],
  ['possible private credential', rules[3][1]],
];

async function main(buildRoot) {
  const root = join(buildRoot, 'work');
  let workCount = 0;
  let guideCount = 0;
  const problems = [];

  async function scanText(path, rel, ruleSet = rules) {
    const text = await readFile(path, 'utf8');
    const kinds = new Set();
    for (const [kind, pattern, prepare] of ruleSet) if (pattern.test(prepare ? prepare(text) : text)) kinds.add(kind);
    for (const kind of kinds) problems.push(rel + ': ' + kind);
  }

  async function walkWork(dir) {
    for (const name of await readdir(dir)) {
      const path = join(dir, name);
      const rel = relative(root, path);
      const stat = await lstat(path);
      if (stat.isDirectory() && !name.startsWith('.')) await walkWork(path);
      else if (!stat.isFile() || name.startsWith('.') || !accepted.test(name)) problems.push(rel + ': unexpected artifact');
      else {
        workCount++;
        if (/\.(?:html|svg|css|js)$/i.test(name)) await scanText(path, rel);
      }
    }
  }

  async function walkGuides(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walkGuides(path);
      else if (entry.isSymbolicLink()) problems.push(relative(buildRoot, path) + ': unexpected artifact');
      else if (/\.html$/i.test(entry.name)) {
        const rel = relative(buildRoot, path);
        if (!entry.isFile()) problems.push(rel + ': unexpected artifact');
        else {
          guideCount++;
          await scanText(path, rel, guideRules);
        }
      }
    }
  }

  try {
    await walkWork(root);
    if (!workCount) throw new Error('No work samples in build output');
    // News cites external sources the same way guides do, so it shares their rules.
    for (const name of ['guides', 'news']) {
      const dir = join(buildRoot, name);
      const stat = await lstat(dir).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
      if (stat?.isDirectory()) await walkGuides(dir);
      else if (stat) problems.push(`${name}: unexpected artifact`);
    }
    problems.push(...await findPrivateNameProblems(buildRoot, PRIVATE_NAME_HASHES));
    if (problems.length) { for (const problem of problems) console.error(problem); process.exitCode = 1; }
    else console.log(`Public artifact check passed (${workCount} work files, ${guideCount} guide and news HTML files).`);
  } catch (error) {
    console.error('Public artifact check could not run: ' + (error.code ?? error.message));
    process.exitCode = 1;
  }
}

// Node can resolve symlinks in the module URL but leave them in argv[1], so compare
// realpaths. If argv[1] cannot be resolved, this module was imported by another entry
// point (Node resolves the script it runs), so stay quiet. main() reports its own errors.
function isEntryPoint() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) await main(resolve(process.argv[2] ?? 'dist'));
