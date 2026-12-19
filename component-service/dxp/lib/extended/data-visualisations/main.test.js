import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { getPalette, getTheme } from '@matrix-cms/highcharts/theme';
import { buildQuery } from './data-source.js';
import component, { DataVisualisations } from './main.js';

// Static fixture; the shipped example and previews use live crash data.
const example = {
  chartType: 'multi-series-line',
  title: 'Visitors by quarter',
  categories: ['Q1', 'Q2', 'Q3', 'Q4'],
  series: [
    { name: 'Brisbane', data: [1200, 1500, 1800, 1650] },
    { name: 'Cairns', data: [800, 950, 1100, 1020] },
    { name: 'Gold Coast', data: [1500, 1700, 2100, 1900] }
  ]
};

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
  assert.match(html, /<caption data-sq-field="title">Visitors by quarter<\/caption>/);
  assert.match(html, /<th scope="row" data-sq-field="categories\[0\]">Q1<\/th><td>1200<\/td><td>800<\/td><td>1500<\/td>/);
  assert.deepEqual(readConfig(html).categories, example.categories);
});

test('data visualisations marks saved text fields for inline editing', async () => {
  const html = await component.main({
    title: 'Visitors',
    description: 'Visitor totals',
    categories: ['Q1'],
    series: [{ name: 'Brisbane', data: [1200] }, { data: [800, 700] }]
  });

  assert.match(html, /<caption data-sq-field="title">Visitors<\/caption>/);
  assert.match(html, /<th scope="col" data-sq-field="series\[0\]\.name">Brisbane<\/th>/);
  assert.doesNotMatch(html, /data-sq-field="series\[1\]\.name"/);
  assert.match(html, /<th scope="row" data-sq-field="categories\[0\]">Q1<\/th>/);
  assert.match(html, /class="data-visualisations__description" data-sq-field="description"/);
  assert.match(html, /<th scope="row">2<\/th>/);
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

const liveSource = { resourceId: 'e88943c0-5968-4972-a15f-38e120d72ec0', categoryField: 'Crash_Year', seriesName: 'Crashes' };
const fallback = { categories: ['2000'], series: [{ name: 'Saved', data: [1] }] };

test('data visualisations renders live data in place of saved values, with the token from info.env', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ success: true, result: { records: [{ category: '2004', value: 25 }, { category: '<script>x</script>', value: 3 }] } })
  );
  const html = await component.main({
    ...fallback,
    title: 'Saved title',
    description: 'Saved description',
    dataSource: liveSource
  }, { env: { DATA_QLD_API_TOKEN: 'secret' } });

  assert.deepEqual(readConfig(html).categories, ['<script>x</script>', '2004']);
  assert.deepEqual(readConfig(html).series, [{ name: 'Crashes', data: [3, 25] }]);
  assert.match(html, /<th scope="row">2004<\/th><td>25<\/td>/);
  assert.match(html, /<caption data-sq-field="title">Saved title<\/caption>/);
  assert.match(html, /class="data-visualisations__description" data-sq-field="description"/);
  assert.doesNotMatch(html, /data-sq-field="(?:categories|series)\[/);
  assert.equal(html.match(/<script/g).length, 1);
  assert.doesNotMatch(html, /secret|data-visualisations__status/);
  assert.equal(fetch.mock.calls[0].arguments[1].headers.authorization, 'secret');
});

test('data visualisations falls back to saved values with a notice when live data fails', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  const html = await component.main({ ...fallback, dataSource: liveSource });
  assert.deepEqual(readConfig(html).categories, ['2000']);
  assert.match(html, /data-sq-field="categories\[0\]"/);
  assert.match(html, /data-sq-field="series\[0\]\.name"/);
  assert.match(html, /<p class="data-visualisations__status" role="status">Live data is unavailable, so this shows saved data\.<\/p>/);

  const empty = await component.main({ dataSource: { ...liveSource, categoryField: 'bad"field' } });
  assert.deepEqual(readConfig(empty).series, []);
  assert.match(empty, /role="status">Live data is currently unavailable\.<\/p>/);
});

test('data visualisations skips the request when no resource ID is set', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('should not be called'); });
  const html = await component.main({ ...fallback, dataSource: { resourceId: '', categoryField: 'Crash_Year' } });
  assert.equal(fetch.mock.callCount(), 0);
  assert.doesNotMatch(html, /data-visualisations__status/);
});

test('data visualisations limits line and pie charts to one series and styles multi-series lines', async () => {
  const line = await readOptions({ ...example, chartType: 'line' });
  assert.equal(line.series.length, 1);
  assert.equal(line.legend.enabled, false);
  assert.match(await component.main({ ...example, chartType: 'line' }), /<thead><tr><td><\/td><th scope="col" data-sq-field="series\[0\]\.name">Brisbane<\/th><\/tr>/);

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

test('the example and every preview query live data with saved values to fall back on', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
  const files = Object.values(manifest.previews).map(({ functionData }) => functionData.main.inputData.path);
  assert.ok(files.includes('example.data.json'));
  for (const file of files) {
    const input = JSON.parse(fs.readFileSync(new URL(`./${file}`, import.meta.url), 'utf8'));
    assert.doesNotThrow(() => buildQuery(input.dataSource), file);
    assert.ok(input.categories.length > 0 && input.series.length > 0, `${file} needs saved categories and series`);
  }
});
