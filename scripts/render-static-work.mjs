import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// Render the same data and records as the client, without interactive-only controls.
const vite = await createServer({ configFile: false, esbuild: { jsx: 'automatic' }, server: { middlewareMode: true, watch: null, hmr: false } });
try {
  const { default: WorkSample } = await vite.ssrLoadModule('/src/components/WorkSample.jsx');
  const html = new URL('../dist/index.html', import.meta.url);
  const template = await readFile(html, 'utf8');
  const marker = '<!-- static-work -->';
  if (!template.includes(marker)) throw new Error('Missing static work marker in built HTML');
  const records = renderToStaticMarkup(createElement(WorkSample, { interactive: false }));
  await writeFile(html, template.replace(marker, () => `<noscript><main>${records}</main></noscript>`));
} finally {
  await vite.close();
}
