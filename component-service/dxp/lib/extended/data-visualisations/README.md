# Data Visualisations Component

A themed Highcharts chart with an accessible data table fallback. Colours come from the design tokens through [`@matrix-cms/highcharts/theme`](../../../../../packages/highcharts/src/theme.js).

## Chart types

| `chartType` | Chart | Series shown |
|---|---|---|
| `bar` | Horizontal bars | All |
| `column` | Vertical columns (default) | All |
| `line` | Single line, no legend | First only |
| `multi-series-line` | One line per series, each with its own dash style and marker, shared tooltip | All |
| `area` | Filled area under each line | All |
| `pie` | One slice per category | First only |

Hidden series stay in the content, so switching from `line` back to `multi-series-line` restores them. The data table always matches what the chart shows.

## Editor options

| Field | Values | Default |
|---|---|---|
| `theme` | `light`, `dark` | `light` |
| `palette` | `categorical` (unrelated series), `monochromatic` (ordered values), `diverging` (values either side of a midpoint) | `categorical` |
| `showLegend` | boolean | `true` |
| `showDataLabels` | boolean, prints values on the chart (pie slices always show their name) | `false` |
| `title`, `subtitle`, `yAxisTitle`, `description` | text | empty |
| `categories` | x-axis labels, or slice names for pie charts | `[]` |
| `series` | `{ name, data: number[] }`, one value per category | `[]` |

## How it renders

`main()` resolves the theme on the server and embeds `{ config, options }` as JSON in the figure, where `options` is complete Highcharts options. The table is shown until the chart mounts, then kept for screen readers only.

- **Squiz DXP:** this is an edge component with no static files. The page template must load the library bundle (`dist/main.js`), which mounts every `[data-component="data-visualisations"]`. The [preview wrapper](./preview.html) stands in for that by passing `options` straight to CDN Highcharts, so the dev UI on `localhost:3300` shows the chosen theme and type.
- **Matrix CMS apps:**

  ```js
  import { DataVisualisations } from '@matrix-cms/component-library';

  const chart = new DataVisualisations(element, { chartType: 'bar', theme: 'dark', categories, series });
  await chart.setType('pie');
  await chart.setTheme('light');
  await chart.update({ palette: 'monochromatic', showDataLabels: true });
  chart.destroy();
  ```
