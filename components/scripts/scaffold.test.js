import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { createComponent, runCli } from './scaffold.js';
import { tempLibrary } from './temp-library.js';

const serviceDir = 'dxp/component-service';

const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');

function allFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? allFiles(file) : [file];
  });
}

test('creates a component from the template with every placeholder filled', (t) => {
  const root = tempLibrary(t);
  const script = read(root, 'src/scripts/main.js');
  createComponent({ libraryRoot: root, tier: 'extended', name: 'hero-banner' });

  const dir = path.join(root, serviceDir, 'extended', 'hero-banner');
  assert.ok(fs.existsSync(path.join(dir, 'css', 'hero-banner.scss')));
  for (const file of allFiles(dir)) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /__|text-block|TextBlock/i, file);
  }

  const manifest = JSON.parse(read(dir, 'manifest.json'));
  assert.equal(manifest.name, 'hero-banner');
  assert.equal(manifest.namespace, 'matrix-cms-hero-banner');
  assert.equal(manifest.displayName, 'Hero Banner');
  assert.match(read(dir, 'main.js'), /export class HeroBanner\b/);
  assert.match(read(dir, 'main.js'), /from '@matrix-cms\/utils'/);
  assert.equal(read(root, 'src/scripts/main.js'), script, 'entries are discovered at build time, not edited');
});

test('replaces a .gitkeep placeholder folder', (t) => {
  const root = tempLibrary(t);
  createComponent({ libraryRoot: root, tier: 'extended', name: 'placeholder-fixture' });

  const dir = path.join(root, serviceDir, 'extended', 'placeholder-fixture');
  assert.ok(!fs.existsSync(path.join(dir, '.gitkeep')));
  assert.ok(fs.existsSync(path.join(dir, 'manifest.json')));
});

test('rejects invalid and duplicate names without creating anything', (t) => {
  const root = tempLibrary(t);
  createComponent({ libraryRoot: root, tier: 'core', name: 'hero' });

  assert.throws(() => createComponent({ libraryRoot: root, tier: 'core', name: 'Hero Banner' }), /kebab-case/);
  assert.throws(() => createComponent({ libraryRoot: root, tier: 'extended', name: 'hero' }), /already exists in core/);
  assert.throws(() => createComponent({ libraryRoot: root, tier: 'other', name: 'card' }), /Tier must be/);
  assert.throws(() => createComponent({ libraryRoot: root, tier: 'core', name: '../core' }), /kebab-case/);

  assert.deepEqual(fs.readdirSync(path.join(root, serviceDir, 'core')), ['hero']);
  assert.deepEqual(fs.readdirSync(path.join(root, serviceDir, 'extended')), ['placeholder-fixture']);
});

async function runPrompts(root, answers, argv = []) {
  const input = new PassThrough();
  const output = new PassThrough();
  let printed = '';
  output.on('data', (chunk) => (printed += chunk));
  input.end(answers.map((answer) => `${answer}\n`).join(''));
  const result = await runCli({ argv, input, output, libraryRoot: root });
  return { result, printed };
}

test('prompts for component, tier and name, re-asking after an invalid name', async (t) => {
  const root = tempLibrary(t);
  const { result, printed } = await runPrompts(root, ['y', 'e', 'Bad Name', 'search-filter']);

  assert.match(printed, /Is it a component \(Squiz component service\)\?/);
  assert.match(printed, /Is it core or extended\?/);
  assert.match(printed, /Use kebab-case/);
  assert.equal(result.dir, path.join(root, serviceDir, 'extended', 'search-filter'));
});

test('stops when the answer is not a component', async (t) => {
  const root = tempLibrary(t);
  const { result, printed } = await runPrompts(root, ['n']);

  assert.equal(result, null);
  assert.match(printed, /Only Squiz component service components/);
  assert.deepEqual(fs.readdirSync(path.join(root, serviceDir, 'core')), []);
});

test('uses --tier and --name without prompting', async (t) => {
  const root = tempLibrary(t);
  const { result, printed } = await runPrompts(root, [], ['--tier', 'core', '--name', 'call-to-action']);

  assert.doesNotMatch(printed, /\?/);
  assert.equal(result.className, 'CallToAction');
});
