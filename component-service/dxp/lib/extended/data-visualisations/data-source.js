// Live chart data from the Queensland Government open data portal (CKAN DataStore).
// Editors choose columns and values; the SQL is built here from validated identifiers and quoted literals.
export const DATA_API_URL = 'https://www.data.qld.gov.au/api/action/datastore_search_sql';

const MAX_ROWS = 10000;
const TIMEOUT_MS = 10000;
const RESOURCE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FIELD = /^[A-Za-z_][A-Za-z0-9_]{0,62}$/;

const list = (value) => (Array.isArray(value) ? value : []);
const asText = (value) => (value == null ? '' : String(value));

function identifier(value, label) {
  if (!FIELD.test(asText(value))) throw new Error(`Invalid ${label} field: use a column name made of letters, digits and underscores.`);
  return `"${value}"`;
}

const literal = (value) => `'${asText(value).replace(/\0/g, '').replace(/'/g, "''")}'`;

function inClause(field, values, label) {
  const items = list(values).map(asText).filter(Boolean);
  return items.length ? `${identifier(field, label)} IN (${items.map(literal).join(', ')})` : null;
}

/** SQL that counts rows per category (and per series, if set) in a DataStore resource. */
export function buildQuery({ resourceId, categoryField, seriesField, seriesValues, filters } = {}) {
  if (!RESOURCE_ID.test(asText(resourceId))) throw new Error('Invalid resource ID: expected a DataStore resource UUID.');
  const category = identifier(categoryField, 'category');
  const series = seriesField ? identifier(seriesField, 'series') : null;

  const where = [
    `${category} IS NOT NULL`,
    series && inClause(seriesField, seriesValues, 'series'),
    ...list(filters).map((filter) => inClause(filter?.field, filter?.values, 'filter'))
  ].filter(Boolean);

  return `SELECT ${category} AS category, ${series ? `${series} AS series, ` : ''}count(*) AS value ` +
    `FROM "${resourceId}" WHERE ${where.join(' AND ')} GROUP BY 1${series ? ', 2' : ''} LIMIT ${MAX_ROWS}`;
}

const compare = new Intl.Collator('en-AU', { numeric: true }).compare;

/** Pivots `{ category, series?, value }` rows into chart categories and zero-filled series. */
export function toChartData(rows, { seriesField, seriesValues, seriesName, sort, limit } = {}) {
  const totals = new Map();
  const cells = new Map();
  const seen = new Set();
  for (const row of list(rows)) {
    const category = asText(row?.category);
    const name = seriesField ? asText(row?.series) : '';
    const value = Number(row?.value) || 0;
    totals.set(category, (totals.get(category) ?? 0) + value);
    cells.set(`${category}\u0000${name}`, value);
    seen.add(name);
  }

  let categories = [...totals.keys()].sort(compare);
  if (sort === 'value') categories.sort((a, b) => totals.get(b) - totals.get(a));
  const max = Number.parseInt(limit, 10);
  if (max > 0) categories = categories.slice(0, max);

  const preferred = list(seriesValues).map(asText).filter(Boolean);
  const names = seriesField
    ? (preferred.length ? preferred : [...seen].sort(compare))
    : [''];

  return {
    categories,
    series: names.map((name) => ({
      name: seriesField ? name : asText(seriesName) || 'Count',
      data: categories.map((category) => cells.get(`${category}\u0000${name}`) ?? 0)
    }))
  };
}

/** Fetches and pivots chart data. Rejects on invalid settings, HTTP errors or API errors. */
export async function fetchChartData(source = {}, { token } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = token;

  const response = await fetch(DATA_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ sql: buildQuery(source) }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`data.qld.gov.au responded with ${response.status}`);
  const body = await response.json();
  if (!body?.success || !Array.isArray(body.result?.records)) {
    throw new Error(`data.qld.gov.au query failed: ${asText(body?.error?.message) || 'unexpected response'}`);
  }
  return toChartData(body.result.records, source);
}
