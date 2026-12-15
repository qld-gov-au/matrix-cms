import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import component, { __ComponentName__ } from './main.js';

const example = JSON.parse(fs.readFileSync(new URL('./example.data.json', import.meta.url), 'utf8'));

test('__component name__ renders the example data', async () => {
  const html = await component.main(example);
  assert.match(html, /class="__component-name__"/);
  assert.ok(html.includes(example.content));
});

test('__component name__ escapes content', async () => {
  const html = await component.main({ content: '<script>alert(1)</script>' });
  assert.doesNotMatch(html, /<script>/);
});

test('__component name__ class updates its content', () => {
  const paragraph = { textContent: '' };
  const instance = new __ComponentName__({ querySelector: () => paragraph });
  instance.setContent('Updated');
  assert.equal(paragraph.textContent, 'Updated');
});
