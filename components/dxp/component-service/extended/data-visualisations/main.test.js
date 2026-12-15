import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import component, { DataVisualisations } from './main.js';

const example = JSON.parse(fs.readFileSync(new URL('./example.data.json', import.meta.url), 'utf8'));

test('data visualisations renders the example data', async () => {
  const html = await component.main(example);
  assert.match(html, /class="data-visualisations"/);
  assert.ok(html.includes(example.content));
});

test('data visualisations escapes content', async () => {
  const html = await component.main({ content: '<script>alert(1)</script>' });
  assert.doesNotMatch(html, /<script>/);
});

test('data visualisations class updates its content', () => {
  const paragraph = { textContent: '' };
  const instance = new DataVisualisations({ querySelector: () => paragraph });
  instance.setContent('Updated');
  assert.equal(paragraph.textContent, 'Updated');
});
