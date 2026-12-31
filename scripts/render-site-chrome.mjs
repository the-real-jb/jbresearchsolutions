import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { footerLinks, primaryLinks, routeHref, siteName, themeSwitchContent, themeSwitchLabel } from '../src/site-chrome.mjs';

const assets = new URL('../public/', import.meta.url);
const explorerRoute = '/work/architecture-reference/explorer/';
export const block = (name, content) => `<!-- ${name}:start -->\n${content}\n<!-- ${name}:end -->`;
const year = 2026; // Keep committed HTML reproducible across calendar years.
// The explorer's policy allows inline scripts only, so it carries its own copy of theme.js.
const explorerEmbed = theme => `<script>
${theme}if (new URLSearchParams(location.search).get('embed') === '1') document.documentElement.dataset.embed = '';
</script>`;

export const seam = (label, shell = '') => `<div class="journal-seam${shell ? ` ${shell}` : ''}" aria-hidden="true"><span>${label}</span></div>`;

export function siteHeader(route, inlineScript) {
  const tracked = route !== explorerRoute && (route.startsWith('/work/') || route.startsWith('/guides/'));
  const analytics = tracked ? '\n<script defer src="/analytics.js"></script>' : '';
  const links = primaryLinks.map(([label, href]) => {
    const current = href === route ? ' aria-current="page"' :
      href === '/guides/' && route.startsWith('/guides/') ? ' aria-current="location"' : '';
    return `      <a class="${href === '#contact' ? 'journal-nav-contact' : 'journal-navlink'}" href="${routeHref(href, route === '/')}"${current}>${label}</a>`;
  }).join('\n');
  return `<header class="journal-header">
  <div class="journal-chrome-shell journal-header-layout">
    <a class="journal-wordmark" href="${route === '/' ? '#hero' : '/'}">${siteName}</a>
    <button class="journal-menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav">Menu</button>
    <nav class="journal-site-nav" id="mobile-nav" aria-label="Main navigation">
${links}
    </nav>
    <div><button type="button" class="theme-switch" role="switch" aria-checked="false" aria-label="${themeSwitchLabel}">${themeSwitchContent}</button></div>
  </div>
</header>${inlineScript === undefined ? '\n<script defer src="/site-menu.js"></script>' : inlineScript ? `\n<script>\n${inlineScript}</script>` : ''}${analytics}`;
}

export function siteFooter({ home = false, closing = false } = {}) {
  return `<footer class="journal-footer${closing ? ' journal-close' : ''}">
  <div class="journal-chrome-shell footer-layout">
    <p class="footer-brand">${siteName}</p>
    <nav aria-label="Footer navigation">
      <ul class="footer-links" role="list">
${footerLinks.map(([label, href]) => `        <li><a href="${routeHref(href, home)}"${label === 'GitHub' ? ' rel="noopener"' : ''}>${label}</a></li>`).join('\n')}
      </ul>
    </nav>
    <p class="footer-note">© ${year} ${siteName}. Greenville, SC.</p>
  </div>
</footer>`;
}

export async function syncStaticChrome({ check }) {
  const sitemap = await readFile(new URL('sitemap.xml', assets), 'utf8');
  const routes = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname).concat(explorerRoute))];
  const journal = await readFile(new URL('journal.css', assets), 'utf8');
  const chrome = journal.match(/\/\* shared chrome start \*\/\n([\s\S]+?)\n\/\* shared chrome end \*\//)?.[1];
  if (!chrome) throw new Error('Missing shared chrome CSS in journal.css');
  const theme = journal.match(/\/\* theme start \*\/\n([\s\S]+?)\n\/\* theme end \*\//)?.[1];
  if (!theme) throw new Error('Missing theme CSS in journal.css');
  const themeScript = await readFile(new URL('theme.js', assets), 'utf8');
  const styles = `/* inline chrome:start */\n${theme}\n${chrome}\n/* inline chrome:end */`;
  const script = await readFile(new URL('site-menu.js', assets), 'utf8');
  for (const route of routes) {
    if (route === '/' || route === '/guides/model-routing/') continue;
    const explorer = route === explorerRoute;
    const file = new URL(`${route.slice(1)}index.html`, assets);
    const html = await readFile(file, 'utf8');
    const header = block('site-header', siteHeader(route, explorer ? script : undefined));
    const footer = block('site-footer', siteFooter({ closing: explorer }));
    let updated = html;
    const blocks = [['site-header', header], ['site-footer', footer]];
    if (explorer) blocks.push(['explorer-embed', block('explorer-embed', explorerEmbed(themeScript))]);
    for (const [marker, replacement] of blocks) {
      const pattern = new RegExp(`<!-- ${marker}:start -->[\\s\\S]+?<!-- ${marker}:end -->`);
      if (!pattern.test(updated)) throw new Error(`Missing ${marker} markers in ${route}`);
      updated = updated.replace(pattern, () => replacement);
    }
    if (explorer) {
      const pattern = /\/\* inline chrome:start \*\/[\s\S]+?\/\* inline chrome:end \*\//;
      if (!pattern.test(updated)) throw new Error('Missing inline chrome CSS markers in explorer');
      updated = updated.replace(pattern, () => styles);
    }
    if (updated !== html) {
      if (check) throw new Error(`Stale site chrome in ${route}. Run node scripts/render-site-chrome.mjs.`);
      await writeFile(file, updated);
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await syncStaticChrome({ check: process.argv.includes('--check') });
}
