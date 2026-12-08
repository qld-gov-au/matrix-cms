#!/usr/bin/env node
// Component library dev server: rebuilds on change, previews every component and can create new ones.
//
//   pnpm dev    http://localhost:4000

import fs from 'fs';
import http from 'http';
import path from 'path';
import { pathToFileURL } from 'url';
import { xssSafeContent as escapeHtml } from '@matrix-cms/utils';
import { appRoot, buildLibrary } from './library.js';

const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};
const WATCHED_EXTENSIONS = new Set(['.js', '.json', '.scss', '.html']);

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

/** Renders each component's built DXP main() with its example.data.json. */
async function renderPreviews(libraryRoot, components, buildId) {
  const previews = [];
  for (const component of components) {
    const manifest = readJson(path.join(component.dir, 'manifest.json'), {});
    const preview = { ...component, manifest, html: '', error: '' };
    try {
      const fnName = manifest.mainFunction ?? 'main';
      const fn = (manifest.functions ?? []).find((candidate) => candidate.name === fnName);
      if (!fn?.entry) throw new Error(`manifest.json has no "${fnName}" function entry.`);
      const bundle = path.join(libraryRoot, 'dist', 'components', component.name, fn.entry);
      const mod = await import(`${pathToFileURL(bundle).href}?build=${buildId}`);
      const render = mod.default?.[fnName];
      if (typeof render !== 'function') throw new Error(`${fn.entry} has no default export with a ${fnName}() function.`);
      preview.html = String(await render(readJson(path.join(component.dir, 'example.data.json'), {})));
    } catch (error) {
      preview.error = error.message;
    }
    previews.push(preview);
  }
  return previews;
}

function renderPage({ port, state }) {
  const cards = state.previews.length
    ? state.previews.map((preview) => `
      <section class="component-item" id="${escapeHtml(preview.name)}">
        <h3>${escapeHtml(preview.manifest.displayName ?? preview.name)}</h3>
        <p><code>${escapeHtml(preview.name)}</code> · ${escapeHtml(preview.tier)} · ${escapeHtml(preview.manifest.description ?? '')}</p>
        <p class="links">
          <a href="/dist/components/${encodeURIComponent(preview.name)}/manifest.json">manifest.json</a>
          ${fs.existsSync(path.join(preview.dir, 'preview.html')) ? `· <a href="/preview/${encodeURIComponent(preview.name)}">preview.html</a>` : ''}
        </p>
        ${preview.error ? `<p class="error">${escapeHtml(preview.error)}</p>` : `<div class="preview">${preview.html}</div>`}
      </section>`).join('')
    : '<p>No components yet. Create one with <code>pnpm scaffold</code>.</p>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Component Library Dev</title>
  <link rel="stylesheet" href="/dist/main.css?build=${state.buildId}">
  <style>
    body { font-family: system-ui; margin: 2rem; max-width: 60rem; }
    h1 { color: #0066cc; }
    .component-item { margin: 1rem 0; padding: 1rem; border: 1px solid #ddd; border-radius: 4px; }
    .component-item h3 { margin: 0 0 0.5rem; }
    .component-item > p { margin: 0 0 0.5rem; color: #666; }
    .preview { border-top: 1px dashed #ddd; padding-top: 1rem; }
    .error { color: #b00020; white-space: pre-wrap; }
  </style>
</head>
<body>
  <h1>Matrix CMS Component Library</h1>
  <p>Development server running on port ${port}. Last built ${escapeHtml(state.builtAt)}.</p>
  ${state.buildError ? `<p class="error">Build failed: ${escapeHtml(state.buildError)}</p>` : ''}

  <h2>Components (${state.previews.length})</h2>
  ${cards}

  <p style="margin-top: 3rem; color: #999; font-size: 0.875rem;">
    Changes to src/ and dxp/ are rebuilt automatically, and this page reloads.
  </p>
  <script type="module" src="/dist/main.js?build=${state.buildId}"></script>
  <script>
    new EventSource('/events').addEventListener('rebuilt', () => location.reload());
  </script>
</body>
</html>`;
}

function send(res, status, body, type = CONTENT_TYPES['.html']) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function serveFile(res, root, relativePath) {
  const file = path.resolve(root, relativePath);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    return;
  }
  send(res, 200, fs.readFileSync(file), CONTENT_TYPES[path.extname(file)] ?? 'application/octet-stream');
}

/** Starts the dev server. Resolves once it's listening, with { server, port, rebuild, close }. */
export async function startDevServer({ libraryRoot = appRoot, port = 4000, host = '127.0.0.1', watch = true, log = console.log } = {}) {
  const distDir = path.join(libraryRoot, 'dist');
  const clients = new Set();
  const state = { buildId: 0, builtAt: 'never', buildError: '', components: [], previews: [] };
  let building = null;
  let rebuildQueued = false;

  async function runBuild() {
    try {
      state.components = await buildLibrary({ libraryRoot, production: false });
      state.buildError = '';
    } catch (error) {
      state.buildError = error.message;
      log(`Build error: ${error.message}`);
    }
    state.buildId += 1;
    state.builtAt = new Date().toLocaleTimeString();
    state.previews = await renderPreviews(libraryRoot, state.components, state.buildId);
    for (const client of clients) client.write('event: rebuilt\ndata: {}\n\n');
    log(`Rebuilt at ${state.builtAt} (${state.components.length} components)`);
  }

  // Serialise builds: changes during a build trigger one more build afterwards.
  function rebuild() {
    if (building) {
      rebuildQueued = true;
      return building;
    }
    building = runBuild().finally(() => {
      building = null;
      if (rebuildQueued) {
        rebuildQueued = false;
        rebuild();
      }
    });
    return building;
  }

  await rebuild();

  let actualPort = port;
  const allowedHosts = () => new Set([`localhost:${actualPort}`, `127.0.0.1:${actualPort}`]);

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      // Only answer requests addressed to this machine, to block DNS rebinding.
      if (!allowedHosts().has(req.headers.host)) {
        send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
        return;
      }

      if (req.method === 'GET' && url.pathname === '/') {
        await building;
        send(res, 200, renderPage({ port: actualPort, state }));
        return;
      }

      if (req.method === 'GET' && url.pathname === '/events') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
        res.write(': connected\n\n');
        clients.add(res);
        req.on('close', () => clients.delete(res));
        return;
      }

      if (req.method === 'GET' && url.pathname.startsWith('/dist/')) {
        serveFile(res, distDir, decodeURIComponent(url.pathname.slice('/dist/'.length)));
        return;
      }

      const previewMatch = req.method === 'GET' && url.pathname.match(/^\/preview\/([a-z0-9-]+)$/);
      if (previewMatch) {
        const component = state.components.find((candidate) => candidate.name === previewMatch[1]);
        if (component) {
          serveFile(res, component.dir, 'preview.html');
        } else {
          send(res, 404, 'Not found', 'text/plain; charset=utf-8');
        }
        return;
      }

      send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    } catch (error) {
      if (!res.headersSent) send(res, error.status ?? 500, error.message, 'text/plain; charset=utf-8');
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });
  actualPort = server.address().port;

  const watchers = [];
  if (watch) {
    let timer;
    const onChange = (_event, filename) => {
      const extension = path.extname(filename ?? '');
      if (extension && !WATCHED_EXTENSIONS.has(extension)) return;
      clearTimeout(timer);
      timer = setTimeout(rebuild, 100);
    };
    watchers.push(
      fs.watch(path.join(libraryRoot, 'src', 'scripts'), { recursive: true }, onChange),
      fs.watch(path.join(libraryRoot, 'src', 'styles'), { recursive: true }, onChange),
      fs.watch(path.join(libraryRoot, 'dxp'), { recursive: true }, onChange)
    );
  }

  async function close() {
    for (const watcher of watchers) watcher.close();
    for (const client of clients) client.end();
    await new Promise((resolve) => server.close(resolve));
    await building;
  }

  return { server, port: actualPort, rebuild, close };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log('Starting component library dev server...\n');
  const port = Number(process.env.PORT ?? 4000);
  const dev = await startDevServer({ port });
  console.log(`\nDev server running at http://localhost:${dev.port}\n`);
  process.on('SIGINT', async () => {
    console.log('\n👋 Shutting down... bye bye');
    await dev.close();
    process.exit(0);
  });
}
