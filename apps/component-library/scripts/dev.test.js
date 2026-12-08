import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { startDevServer } from './dev.js';
import { buildLibrary } from './library.js';
import { createComponent } from './scaffold.js';
import { tempLibrary } from './temp-library.js';

test('build discovers components in every tier and drops deleted ones', async (t) => {
  const root = tempLibrary(t);
  createComponent({ libraryRoot: root, tier: 'core', name: 'core-fixture' });
  createComponent({ libraryRoot: root, tier: 'extended', name: 'extended-fixture' });
  fs.appendFileSync(path.join(root, 'dxp/component-service/extended/extended-fixture/css/extended-fixture.scss'), '\n.extended-fixture-test { color: red; }\n');
  await buildLibrary({ libraryRoot: root });

  const library = await import(`${path.join(root, 'dist/main.js')}?v=1`);
  assert.deepEqual([...library.ComponentRegistry.components.keys()], ['core-fixture', 'extended-fixture']);
  assert.equal(typeof library.CoreFixture, 'function');
  assert.match(fs.readFileSync(path.join(root, 'dist/main.css'), 'utf8'), /\.extended-fixture-test/);

  const bundle = await import(path.join(root, 'dist/components/extended-fixture/main.js'));
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'dist/components/extended-fixture/main.js'), 'utf8'), /@matrix-cms\//);
  assert.match(await bundle.default.main({ content: '<b>' }), /class="extended-fixture"[\s\S]*&lt;b&gt;/);

  fs.rmSync(path.join(root, 'dxp/component-service/core/core-fixture'), { recursive: true });
  await buildLibrary({ libraryRoot: root });
  assert.deepEqual(fs.readdirSync(path.join(root, 'dist/components')), ['extended-fixture']);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'dist/main.js'), 'utf8'), /core-fixture/);
});

test('build rejects the same name in core and extended', async (t) => {
  const root = tempLibrary(t);
  createComponent({ libraryRoot: root, tier: 'core', name: 'card' });
  fs.cpSync(path.join(root, 'dxp/component-service/core/card'), path.join(root, 'dxp/component-service/extended/card'), { recursive: true });

  await assert.rejects(buildLibrary({ libraryRoot: root }), /"card" exists in both core and extended/);
});

async function devServer(t) {
  const root = tempLibrary(t);
  createComponent({ libraryRoot: root, tier: 'core', name: 'core-fixture' });
  const dev = await startDevServer({ libraryRoot: root, port: 0, watch: false, log: () => {} });
  t.after(() => dev.close());
  const base = `http://localhost:${dev.port}`;
  return { root, base, dev };
}

test('dev server previews components and picks up scaffolded ones', async (t) => {
  const { root, base, dev } = await devServer(t);

  const page = await (await fetch(base)).text();
  assert.match(page, /<h3>Core Fixture<\/h3>/);
  assert.match(page, /class="core-fixture"/);
  assert.doesNotMatch(page, /<form/);
  assert.equal((await fetch(`${base}/components`, { method: 'POST' })).status, 404);

  createComponent({ libraryRoot: root, tier: 'extended', name: 'new-fixture' });
  await dev.rebuild();
  assert.match(await (await fetch(base)).text(), /<h3>New Fixture<\/h3>/);
  assert.equal((await fetch(`${base}/dist/components/new-fixture/manifest.json`)).status, 200);
  assert.equal((await fetch(`${base}/preview/new-fixture`)).status, 200);
});

test('dev server rejects other hosts and paths outside dist', async (t) => {
  const { base } = await devServer(t);

  const port = new URL(base).port;
  const rebound = await new Promise((resolve, reject) => {
    import('node:http').then(({ request }) => {
      request({ host: '127.0.0.1', port, path: '/', headers: { Host: `attacker.example:${port}` } }, resolve)
        .on('error', reject)
        .end();
    });
  });
  rebound.resume();
  assert.equal(rebound.statusCode, 403);

  assert.equal((await fetch(`${base}/dist/..%2Fsrc%2Fscripts%2Fmain.js`)).status, 404);
});
