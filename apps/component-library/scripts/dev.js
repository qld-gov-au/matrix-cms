#!/usr/bin/env node

import * as esbuild from 'esbuild';
import * as sass from 'sass';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(__dirname, '..');
const distDir = path.join(appRoot, 'dist');
const projectRoot = path.join(appRoot, '..', '..');
const PORT = 4000;

async function dev() {
  console.log('Starting component library dev server...\n');

  // Create dist directory
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  // Initial build
  await rebuild();

  // Setup file watchers
  console.log('Watching for changes...\n');
  const watcher = fs.watch(
    path.join(appRoot, 'src'),
    { recursive: true },
    (eventType, filename) => {
      if (filename && (filename.endsWith('.scss') || filename.endsWith('.js'))) {
        console.log(`Changed: ${filename}`);
        rebuild().catch(e => console.error('Build error:', e.message));
      }
    }
  );

  // Also watch components
  const componentWatcher = fs.watch(
    path.join(appRoot, 'dxp/component-service'),
    { recursive: true },
    (eventType, filename) => {
      if (filename && (filename.endsWith('.scss') || filename.endsWith('.js'))) {
        console.log(`Changed: ${filename}`);
        rebuild().catch(e => console.error('Build error:', e.message));
      }
    }
  );

  // Start simple dev server
  const server = http.createServer((req, res) => {
    // Serve dist files
    if (req.url.startsWith('/dist/')) {
      const filePath = path.join(appRoot, req.url);
      const ext = path.extname(filePath);
      let contentType = 'text/plain';

      if (ext === '.js') contentType = 'application/javascript';
      if (ext === '.css') contentType = 'text/css';
      if (ext === '.json') contentType = 'application/json';

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(fs.readFileSync(filePath));
        return;
      }
    }

    // Serve component preview
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Component Library Dev</title>
          <link rel="stylesheet" href="/dist/main.css">
          <style>
            body { font-family: system-ui; margin: 2rem; }
            h1 { color: #0066cc; }
            .component-list { margin-top: 2rem; }
            .component-item { margin: 1rem 0; padding: 1rem; border: 1px solid #ddd; border-radius: 4px; }
            .component-item h3 { margin: 0 0 0.5rem 0; }
            .component-item p { margin: 0; color: #666; }
          </style>
        </head>
        <body>
          <h1>Matrix CMS Component Library</h1>
          <p>Development server running on port ${PORT}</p>
          
          <div class="component-list">
            <h2>Available Components</h2>
            <div class="component-item">
              <h3>Text Block</h3>
              <p><code>text-block</code> - A simple text display component</p>
              <div class="text-block text-block--left">
                <p>This is an example of the text-block component in action.</p>
              </div>
            </div>
          </div>

          <p style="margin-top: 3rem; color: #999; font-size: 0.875rem;">
            Changes to src/ and dxp/ directories are watched and rebuilt automatically.
          </p>
        </body>
        </html>
      `);
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  server.listen(PORT, () => {
    console.log(`Dev server running at http://localhost:${PORT}\n`);
  });

  // Cleanup on exit
  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down... bye bye');
    watcher.close();
    componentWatcher.close();
    server.close();
    process.exit(0);
  });
}

async function rebuild() {
  try {
    // Build SCSS to CSS with proper load paths
    const scssResult = sass.compile(path.join(appRoot, 'src/styles/main.scss'), {
      loadPaths: [
        path.join(projectRoot, 'packages'),
        path.join(projectRoot, 'apps/component-library')
      ],
      silenceDeprecations: ['import']
    });
    fs.writeFileSync(path.join(distDir, 'main.css'), scssResult.css);

    // Build JavaScript with esbuild
    await esbuild.build({
      entryPoints: [path.join(appRoot, 'src/scripts/main.js')],
      bundle: true,
      outfile: path.join(distDir, 'main.js'),
      format: 'esm',
      minify: false,
      sourcemap: 'inline',
      platform: 'browser',
      target: ['es2020']
    });

    console.log('Rebuilt at', new Date().toLocaleTimeString());
  } catch (error) {
    console.error('Build error:', error.message);
  }
}

dev();
