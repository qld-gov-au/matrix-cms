import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { getPalette, getTheme } from '@matrix-cms/highcharts/theme';
import component, { DataVisualisations } from './main.js';

const example = JSON.parse(fs.readFileSync(new URL('./example.data.json', import.meta.url), 'utf8'));

const readEmbedded = (html) => JSON.parse(html.match(/<script type="application\/json"[^>]*>(.*?)<\/script>/s)[1]);
const readConfig = (html) => readEmbedded(html).config;
const readOptions = async (input) => readEmbedded(await component.main(input)).options;

function fakeElement(html) {
  const config = html.match(/<script type="application\/json"[^>]*>(.*?)<\/script>/s)[1];
  const classes = new Set();
  const chart = {};
  return {
    chart,
    classes,
    classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name) },
    querySelector: (selector) => (selector.includes('config') ? { textContent: config } : chart)
  };
}

test('data visualisations renders the chart config and a data table', async () => {
  const html = await component.main(example);
  assert.match(html, /data-component="data-visualisations"/);
  assert.match(html, /<caption>Visitors by quarter<\/caption>/);
  assert.match(html, /<th scope="row">Q1<\/th><td>1200<\/td><td>800<\/td><td>1500<\/td>/);
  assert.deepEqual(readConfig(html).categories, example.categories);
});

test('data visualisations escapes text and cannot break out of the config script', async () => {
  const html = await component.main({
    title: '</script><script>alert(1)</script>',
    categories: ['<b>x</b>'],
    series: [{ name: 'A', data: [1] }]
  });
  assert.equal(html.match(/<script/g).length, 1);
  assert.equal(readConfig(html).title, '</script><script>alert(1)</script>');
  assert.doesNotMatch(html, /<b>x<\/b>/);
});

test('data visualisations falls back to a column chart and drops non-numeric values', async () => {
  const config = readConfig(await component.main({ chartType: 'bogus', series: [{ name: 'A', data: [1, 'x', '2'] }] }));
  assert.equal(config.type, 'column');
  assert.deepEqual(config.series[0].data, [1, null, 2]);
});

test('data visualisations class mounts, updates and destroys the chart', async () => {
  const element = fakeElement(await component.main(example));
  const calls = [];
  const createChart = (container, options) => {
    calls.push({ container, options });
    return { update: (next) => calls.push({ update: next }), destroy: () => calls.push('destroy') };
  };

  const instance = await new DataVisualisations(element, { createChart: async () => createChart }).ready;
  assert.equal(calls[0].container, element.chart);
  assert.equal(calls[0].options.chart.type, 'line');
  assert.deepEqual(calls[0].options.xAxis.categories, example.categories);
  assert.ok(element.classes.has('data-visualisations--ready'));

  await instance.setType('pie');
  assert.equal(calls[1].update.series.length, 1);
  assert.deepEqual(calls[1].update.series[0].data[0], { name: 'Q1', y: 1200 });

  instance.destroy();
  assert.equal(calls[2], 'destroy');
  assert.ok(!element.classes.has('data-visualisations--ready'));
});

test('data visualisations applies the chosen theme and palette', async () => {
  const dark = await readOptions({ ...example, theme: 'dark' });
  assert.equal(dark.chart.backgroundColor, getTheme('dark').chart.backgroundColor);
  assert.deepEqual(dark.colors, getPalette('dark').categorical);
  assert.equal(dark.plotOptions.series.borderColor, getTheme('dark').plotOptions.series.borderColor);

  const mono = await readOptions({ ...example, palette: 'monochromatic' });
  assert.equal(mono.colors.length, example.series.length);
  assert.ok(mono.colors.every((colour) => getPalette('light').monochromatic.slice(4).includes(colour)));
});

test('data visualisations limits line and pie charts to one series and styles multi-series lines', async () => {
  const line = await readOptions({ ...example, chartType: 'line' });
  assert.equal(line.series.length, 1);
  assert.equal(line.legend.enabled, false);
  assert.match(await component.main({ ...example, chartType: 'line' }), /<thead><tr><td><\/td><th scope="col">Brisbane<\/th><\/tr>/);

  const multi = await readOptions({ ...example, chartType: 'multi-series-line' });
  assert.equal(multi.chart.type, 'line');
  assert.deepEqual(multi.series.map(({ dashStyle }) => dashStyle), ['Solid', 'ShortDash', 'ShortDot']);
  assert.equal(multi.legend.enabled, true);

  const bar = await readOptions({ ...example, chartType: 'bar', showDataLabels: true });
  assert.equal(bar.chart.type, 'bar');
  assert.equal(bar.series.length, 3);
  assert.equal(bar.plotOptions.series.dataLabels.enabled, true);

  const area = await readOptions({ ...example, chartType: 'area' });
  assert.equal(area.chart.type, 'area');
  assert.equal(area.series.length, 3);
});
