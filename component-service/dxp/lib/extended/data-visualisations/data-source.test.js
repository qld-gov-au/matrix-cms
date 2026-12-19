import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildQuery, fetchChartData, toChartData } from './data-source.js';

const RESOURCE = 'e88943c0-5968-4972-a15f-38e120d72ec0';

test('buildQuery counts rows per category from the resource', () => {
  assert.equal(
    buildQuery({ resourceId: RESOURCE, categoryField: 'Crash_Year' }),
    `SELECT "Crash_Year" AS category, count(*) AS value FROM "${RESOURCE}" WHERE "Crash_Year" IS NOT NULL GROUP BY 1 LIMIT 10000`
  );
});

test('buildQuery groups by a series field and applies filters as quoted literals', () => {
  assert.equal(
    buildQuery({
      resourceId: RESOURCE,
      categoryField: 'Crash_Year',
      seriesField: 'Crash_Severity',
      seriesValues: ['Fatal', 'Minor injury'],
      filters: [{ field: 'Loc_Suburb', values: ["O'Connell"] }, { field: 'Crash_Type', values: [] }]
    }),
    `SELECT "Crash_Year" AS category, "Crash_Severity" AS series, count(*) AS value FROM "${RESOURCE}" ` +
      `WHERE "Crash_Year" IS NOT NULL AND "Crash_Severity" IN ('Fatal', 'Minor injury') AND "Loc_Suburb" IN ('O''Connell') ` +
      'GROUP BY 1, 2 LIMIT 10000'
  );
});

test('buildQuery rejects resource ids and field names that are not plain identifiers', () => {
  assert.throws(() => buildQuery({ resourceId: 'x" ; DROP TABLE y; --', categoryField: 'Crash_Year' }), /resource ID/);
  assert.throws(() => buildQuery({ resourceId: RESOURCE, categoryField: 'Crash_Year" --' }), /field/);
  assert.throws(() => buildQuery({ resourceId: RESOURCE, categoryField: '' }), /field/);
  assert.throws(
    () => buildQuery({ resourceId: RESOURCE, categoryField: 'A', filters: [{ field: 'B)', values: ['x'] }] }),
    /field/
  );
});

test('toChartData pivots rows into categories and zero-filled series in the chosen order', () => {
  const rows = [
    { category: '2005', series: 'Fatal', value: 3 },
    { category: '2004', series: 'Minor injury', value: '7' },
    { category: '2004', series: 'Fatal', value: 2 }
  ];
  assert.deepEqual(
    toChartData(rows, { seriesField: 'Crash_Severity', seriesValues: ['Minor injury', 'Fatal'] }),
    {
      categories: ['2004', '2005'],
      series: [
        { name: 'Minor injury', data: [7, 0] },
        { name: 'Fatal', data: [2, 3] }
      ]
    }
  );
});

test('toChartData names a single series and can rank and limit categories by total', () => {
  const rows = [
    { category: 'Brisbane City', value: 50 },
    { category: 'Cairns Region', value: 10 },
    { category: 'Gold Coast City', value: 30 }
  ];
  assert.deepEqual(toChartData(rows, { seriesName: 'Crashes', sort: 'value', limit: 2 }), {
    categories: ['Brisbane City', 'Gold Coast City'],
    series: [{ name: 'Crashes', data: [50, 30] }]
  });
  assert.deepEqual(toChartData(rows, { sort: 'bogus', limit: 'x' }).categories, ['Brisbane City', 'Cairns Region', 'Gold Coast City']);
  assert.equal(toChartData(rows, {}).series[0].name, 'Count');
});

test('fetchChartData posts the query and sends the token only when one is set', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push({ url, init });
    return Response.json({ success: true, result: { records: [{ category: 'Fatal', value: 6547 }] } });
  });
  const source = { resourceId: RESOURCE, categoryField: 'Crash_Severity', seriesName: 'Crashes' };

  assert.deepEqual(await fetchChartData(source), { categories: ['Fatal'], series: [{ name: 'Crashes', data: [6547] }] });
  assert.equal(calls[0].url, 'https://www.data.qld.gov.au/api/action/datastore_search_sql');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(JSON.parse(calls[0].init.body).sql, buildQuery(source));
  assert.equal(calls[0].init.headers.authorization, undefined);

  await fetchChartData(source, { token: 'secret' });
  assert.equal(calls[1].init.headers.authorization, 'secret');
});

test('fetchChartData rejects failed or malformed responses', async (t) => {
  const source = { resourceId: RESOURCE, categoryField: 'Crash_Year' };
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('nope', { status: 500 }));
  await assert.rejects(fetchChartData(source), /500/);

  fetch.mock.mockImplementation(async () => Response.json({ success: false, error: { message: 'bad' } }));
  await assert.rejects(fetchChartData(source), /data.qld.gov.au/);
});
