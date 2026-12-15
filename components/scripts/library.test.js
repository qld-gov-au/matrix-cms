import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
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

  const component = path.join(root, 'dist/components/extended-fixture');
  const manifest = JSON.parse(fs.readFileSync(path.join(component, 'manifest.json'), 'utf8'));
  const { inputData, wrapper } = manifest.previews.default.functionData[manifest.mainFunction];
  const example = JSON.parse(fs.readFileSync(path.join(component, inputData.path), 'utf8'));
  assert.ok(example.content);
  assert.match(fs.readFileSync(path.join(component, wrapper.path), 'utf8'), /\[component:\/\/output\]/);
  for (const { file } of manifest.functions[0].output.staticFiles) {
    const asset = fs.readFileSync(path.join(component, manifest.staticFiles.locationRoot, file.filepath), 'utf8');
    assert.match(asset, /extended-fixture/);
  }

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

