// Use the ES module build so add-on modules register on the same instance
// (the UMD add-ons rely on a browser `window._Highcharts` global).
import Highcharts from 'highcharts/es-modules/masters/highcharts.src.js';
import 'highcharts/es-modules/masters/modules/accessibility.src.js';

import { getTheme } from './theme.js';

export { getTheme, getPalette, themeModes } from './theme.js';

/**
 * Creates a Highcharts instance with simplified API
 * @param {HTMLElement} container - DOM element to render chart
 * @param {Object} options - Highcharts configuration options
 * @returns {Object} Chart instance with enhanced methods
 */
export function createChart(container, options) {
  if (!container) {
    throw new Error('Chart container element is required');
  }

  // Build the Highcharts configuration
  const config = buildChartConfig(options);
  const themeState = pickThemeOptions(options);

  // Create the chart
  const chart = Highcharts.chart(container, config);

  // Return enhanced chart instance
  return {
    // Original Highcharts methods
    update(newOptions) {
      // Keep the chart's mode/theme unless the update changes them
      Object.assign(themeState, pickThemeOptions(newOptions));
      const updatedConfig = buildChartConfig({ ...newOptions, ...themeState });
      chart.update(updatedConfig);
      return this;
    },
    destroy() {
      chart.destroy();
    },
    redraw() {
      chart.redraw();
      return this;
    },
    getSeries() {
      return chart.series;
    },
    addSeries(seriesOptions) {
      chart.addSeries(seriesOptions);
      return this;
    },
    removeSeries(index) {
      if (chart.series[index]) {
        chart.series[index].remove();
      }
      return this;
    },
    // Access to underlying Highcharts instance
    _chart: chart,
    getHighcharts() {
      return chart;
    }
  };
}

/**
 * Creates a manager for handling multiple charts
 * @returns {Object} Chart manager instance
 */
export function createChartManager() {
  const charts = new Map();
  let idCounter = 0;

  return {
    /**
     * Create a new chart
     * @param {HTMLElement} container - DOM element to render chart
     * @param {Object} options - Chart options
     * @param {string} id - Optional chart ID
     * @returns {Object} Chart instance
     */
    create(container, options, id) {
      const chartId = id || `chart-${idCounter++}`;
      const chart = createChart(container, options);
      charts.set(chartId, chart);
      return chart;
    },

    /**
     * Get a chart by ID
     * @param {string} id - Chart ID
     * @returns {Object|undefined} Chart instance
     */
    get(id) {
      return charts.get(id);
    },

    /**
     * Get all charts
     * @returns {Map} All managed charts
     */
    getAll() {
      return new Map(charts);
    },

    /**
     * Destroy a specific chart
     * @param {string} id - Chart ID
     * @returns {boolean} Whether chart was found and destroyed
     */
    destroy(id) {
      const chart = charts.get(id);
      if (chart) {
        chart.destroy();
        charts.delete(id);
        return true;
      }
      return false;
    },

    /**
     * Destroy all charts
     */
    destroyAll() {
      charts.forEach(chart => chart.destroy());
      charts.clear();
    },

    /**
     * Get number of managed charts
     * @returns {number} Chart count
     */
    count() {
      return charts.size;
    }
  };
}

function pickThemeOptions(options = {}) {
  const picked = {};
  if ('mode' in options) picked.mode = options.mode;
  if ('theme' in options) picked.theme = options.theme;
  return picked;
}

/**
 * Build a complete Highcharts configuration from simplified options
 * @private
 * @param {Object} options - User-provided options
 * @returns {Object} Complete Highcharts configuration
 */
function buildChartConfig(options) {
  const {
    type = 'line',
    title,
    subtitle,
    series = [],
    xAxis,
    yAxis,
    legend,
    tooltip,
    plotOptions,
    colors,
    chart: chartOptions,
    mode = 'light',
    theme = getTheme(mode),
    description,
    accessibility,
    ...rest
  } = options;

  const config = {
    chart: {
      type,
      ...chartOptions
    },
    series,
    ...rest
  };

  if (description || accessibility) {
    config.accessibility = {
      ...(description && { description }),
      ...accessibility
    };
  }

  // Only add optional properties if they're provided
  if (title) config.title = { text: title };
  if (subtitle) config.subtitle = { text: subtitle };
  if (xAxis) config.xAxis = xAxis;
  if (yAxis) config.yAxis = yAxis;
  if (legend) config.legend = legend;
  if (tooltip) config.tooltip = tooltip;
  if (plotOptions) config.plotOptions = plotOptions;
  if (colors) config.colors = colors;

  // Chart-specific options take precedence over the theme; `theme: false` opts out
  return theme ? Highcharts.merge(theme, config) : config;
}

/**
 * Utility to create a responsive chart
 * @param {HTMLElement} container - DOM element to render chart
 * @param {Object} options - Chart options
 * @returns {Object} Chart instance
 */
export function createResponsiveChart(container, options) {
  const chart = createChart(container, {
    ...options,
    chart: {
      ...options.chart,
      marginRight: 50,
      marginLeft: 50
    },
    responsive: {
      rules: [
        {
          condition: {
            maxWidth: 500
          },
          chartOptions: {
            legend: {
              layout: 'vertical',
              align: 'bottom',
              verticalAlign: 'bottom'
            },
            plotOptions: {
              series: {
                dataLabels: {
                  enabled: false
                }
              }
            }
          }
        }
      ]
    }
  });

  return chart;
}

/**
 * Export Highcharts for direct access if needed
 */
export { Highcharts };
