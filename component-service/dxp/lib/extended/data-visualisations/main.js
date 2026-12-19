import { getPalette, getTheme, themeModes } from '@matrix-cms/highcharts/theme';
import { onDomReady, xssSafeContent } from '@matrix-cms/utils';
import { fetchChartData } from './data-source.js';

export const CHART_TYPES = ['bar', 'column', 'line', 'multi-series-line', 'area', 'pie'];
export const THEMES = themeModes;
export const PALETTES = ['categorical', 'monochromatic', 'diverging'];

const HIGHCHARTS_TYPES = { 'multi-series-line': 'line' };
// Line styles that tell series apart without relying on colour.
const DASH_STYLES = ['Solid', 'ShortDash', 'ShortDot', 'DashDot', 'LongDash'];
// Monochromatic scales start next to the background colour, so skip the steps that would disappear into it.
const MONOCHROMATIC_SKIP = 4;

const CONFIG_SELECTOR = 'script.data-visualisations__config';
const CHART_SELECTOR = '.data-visualisations__chart';

const asText = (value) => (value == null ? '' : String(value));
const asBoolean = (value, fallback) => (value == null || value === '' ? fallback : value === true || value === 'true');
const pick = (value, allowed) => (allowed.includes(value) ? value : allowed[0]);
const sqField = (path) => (path ? ` data-sq-field="${xssSafeContent(path)}"` : '');

export function normaliseChart({
  chartType = 'column',
  theme = 'light',
  palette = 'categorical',
  showLegend = true,
  showDataLabels = false,
  title = '',
  subtitle = '',
  yAxisTitle = '',
  categories = [],
  series = []
} = {}) {
  return {
    type: CHART_TYPES.includes(chartType) ? chartType : 'column',
    theme: pick(theme, THEMES),
    palette: pick(palette, PALETTES),
    showLegend: asBoolean(showLegend, true),
    showDataLabels: asBoolean(showDataLabels, false),
    title: asText(title),
    subtitle: asText(subtitle),
    yAxisTitle: asText(yAxisTitle),
    categories: (Array.isArray(categories) ? categories : []).map(asText),
    series: (Array.isArray(series) ? series : []).map((item, index) => ({
      name: asText(item?.name) || `Series ${index + 1}`,
      data: (Array.isArray(item?.data) ? item.data : []).map((value) => {
        const number = Number(value);
        return value === null || value === '' || !Number.isFinite(number) ? null : number;
      })
    }))
  };
}

// Line and pie charts show one series; the rest stay in the config so switching type keeps them.
function visibleSeries({ type, series }) {
  return type === 'line' || type === 'pie' ? series.slice(0, 1) : series;
}

// Picks `count` evenly spaced colours so sequential scales use their full range.
function spread(scale, count) {
  if (count <= 1) return scale.slice(Math.floor(scale.length / 2), Math.floor(scale.length / 2) + 1);
  if (count >= scale.length) return scale;
  return Array.from({ length: count }, (_, i) => scale[Math.round((i * (scale.length - 1)) / (count - 1))]);
}

function paletteColours({ theme, palette, type, categories }, series) {
  const scales = getPalette(theme);
  if (palette === 'categorical') return scales.categorical;
  const scale = palette === 'monochromatic' ? scales.monochromatic.slice(MONOCHROMATIC_SKIP) : scales.diverging;
  return spread(scale, type === 'pie' ? categories.length : series.length);
}

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

function merge(target, source) {
  const result = { ...target };
  for (const [key, value] of Object.entries(source)) {
    result[key] = isObject(value) && isObject(result[key]) ? merge(result[key], value) : value;
  }
  return result;
}

/** Complete Highcharts options for a normalised config, with the design-token theme applied. */
export function toChartOptions(config) {
  const { type, theme, showLegend, showDataLabels, title, subtitle, yAxisTitle, categories } = config;
  const series = visibleSeries(config);
  const options = {
    chart: { type: HIGHCHARTS_TYPES[type] ?? type },
    title: { text: title || null },
    subtitle: { text: subtitle || null },
    colors: paletteColours(config, series),
    legend: { enabled: showLegend && type !== 'line' },
    credits: { enabled: false },
    // The data table is the accessible alternative, so the chart itself is aria-hidden.
    accessibility: { enabled: false },
    plotOptions: { series: { dataLabels: { enabled: showDataLabels } } }
  };

  if (type === 'pie') {
    // Pie charts label each slice by category instead of using axes.
    options.series = series.map(({ name, data }) => ({
      name,
      data: data.map((y, index) => ({ name: categories[index] ?? `${index + 1}`, y }))
    }));
    options.plotOptions.pie = {
      showInLegend: true,
      dataLabels: { enabled: true, format: showDataLabels ? '{point.name}: {point.y}' : '{point.name}' }
    };
  } else {
    options.xAxis = { categories };
    options.yAxis = { title: { text: yAxisTitle || null } };
    options.series = series.map(({ name, data }, index) => (
      type === 'multi-series-line' ? { name, data, dashStyle: DASH_STYLES[index % DASH_STYLES.length] } : { name, data }
    ));
  }

  if (type === 'line' || type === 'multi-series-line') {
    options.plotOptions.series.marker = { enabled: true };
  }
  if (type === 'multi-series-line') options.tooltip = { shared: true };

  return merge(getTheme(theme), options);
}

// Escapes characters that could close the <script> element or break inline JSON.
function serialise(value) {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (char) =>
    `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`
  );
}

function renderTable(config, input, editable) {
  const { title, categories } = config;
  const series = visibleSeries(config);
  const rows = Math.max(categories.length, ...series.map(({ data }) => data.length), 0);
  const header = series.map(({ name }, index) => {
    const field = editable && asText(input.series?.[index]?.name) ? `series[${index}].name` : '';
    return `<th scope="col"${sqField(field)}>${xssSafeContent(name)}</th>`;
  }).join('');
  const body = Array.from({ length: rows }, (_, row) => {
    const label = categories[row] ?? `${row + 1}`;
    const cells = series.map(({ data }) => `<td>${data[row] ?? ''}</td>`).join('');
    const field = editable && row < categories.length ? `categories[${row}]` : '';
    return `<tr><th scope="row"${sqField(field)}>${xssSafeContent(label)}</th>${cells}</tr>`;
  }).join('');

  return `<table class="data-visualisations__table">
        ${title ? `<caption${sqField('title')}>${xssSafeContent(title)}</caption>` : ''}
        <thead><tr><td></td>${header}</tr></thead>
        <tbody>${body}</tbody>
      </table>`;
}

// Live data replaces the saved categories and series; if it fails, the saved values are shown with a notice.
async function withLiveData(input, info) {
  if (!input.dataSource?.resourceId) return { input, liveData: false };
  try {
    const live = await fetchChartData(input.dataSource, { token: info?.env?.DATA_QLD_API_TOKEN });
    return { input: { ...input, ...live }, liveData: true };
  } catch {
    const saved = Array.isArray(input.series) && input.series.length > 0;
    return {
      input,
      liveData: false,
      notice: saved ? 'Live data is unavailable, so this shows saved data.' : 'Live data is currently unavailable.'
    };
  }
}

// DXP Export - called by Squiz DXP platform
export default {
  async main(rawInput = {}, info = {}) {
    const { input, notice, liveData } = await withLiveData(rawInput, info);
    const config = normaliseChart(input);
    const status = notice ? `<p class="data-visualisations__status" role="status">${notice}</p>` : '';
    const description = input.description
      ? `<figcaption class="data-visualisations__description"${sqField('description')}>${xssSafeContent(input.description)}</figcaption>`
      : '';

    // `options` is ready for Highcharts.chart(); `config` lets the browser class re-render after updates.
    return `
      <figure class="data-visualisations data-visualisations--${config.type} data-visualisations--${config.theme}" data-component="data-visualisations">
        <div class="data-visualisations__chart" aria-hidden="true"></div>
        <script type="application/json" class="data-visualisations__config">${serialise({ config, options: toChartOptions(config) })}</script>
        ${status}
        ${renderTable(config, rawInput, !liveData)}
        ${description}
      </figure>
    `;
  }
};

// Matrix-CMS Export - renders the chart in the browser
export class DataVisualisations {
  constructor(element, options = {}) {
    this.element = element;
    this.loadChart = options.createChart ?? (async () => {
      const { Highcharts } = await import('@matrix-cms/highcharts');
      return (container, chartOptions) => Highcharts.chart(container, chartOptions);
    });
    this.config = normaliseChart({ ...this.readConfig(), ...options });
    this.chart = null;
    this.ready = this.init();
  }

  readConfig() {
    const script = this.element?.querySelector?.(CONFIG_SELECTOR);
    if (!script?.textContent) return {};
    try {
      const { type, ...config } = JSON.parse(script.textContent).config ?? {};
      return { chartType: type, ...config };
    } catch {
      return {};
    }
  }

  async init() {
    const container = this.element?.querySelector?.(CHART_SELECTOR) ?? this.element;
    if (!container) return this;
    const createChart = await this.loadChart();
    if (this.destroyed) return this;
    this.chart = createChart(container, toChartOptions(this.config));
    this.element.classList?.add('data-visualisations--ready');
    return this;
  }

  async update(options = {}) {
    await this.ready;
    const { type, ...current } = this.config;
    this.config = normaliseChart({ chartType: type, ...current, ...options });
    // oneToOne so series hidden by the new type are removed.
    this.chart?.update(toChartOptions(this.config), true, true);
    return this;
  }

  setType(chartType) {
    return this.update({ chartType });
  }

  setTheme(theme) {
    return this.update({ theme });
  }

  destroy() {
    this.destroyed = true;
    this.chart?.destroy();
    this.chart = null;
    this.element?.classList?.remove('data-visualisations--ready');
  }
}

// Auto-initialization for all data-visualisations components on page (browser only)
function initDataVisualisations() {
  document.querySelectorAll('[data-component="data-visualisations"]').forEach((element) => {
    new DataVisualisations(element);
  });
}

onDomReady(initDataVisualisations);
