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
| `dataSource` | live data settings, see [Live data](#live-data) | empty |

## Inline editing

The saved title, description, series names and category labels are marked with `data-sq-field` in the component output. The series and category fields are marked only when saved values are being rendered; successful live-data results are not mapped back to saved fields. The chart itself is rendered by Highcharts, so its SVG text is not directly inline-editable. The title, series names and categories are marked in the accessible data table, which is visually hidden after the chart mounts; the description remains visible.

## Live data

Set `dataSource` to chart a [data.qld.gov.au](https://www.data.qld.gov.au) DataStore resource. `main()` counts rows on the server with `datastore_search_sql` when the component renders, so the table and chart arrive with current values. A raw `datastore_search` can't do this, because it returns individual records rather than totals.

| `dataSource` field | Use | Example |
|---|---|---|
| `resourceId` | Resource UUID from the resource page URL. Leave empty to use `categories` and `series` instead | `e88943c0-5968-4972-a15f-38e120d72ec0` |
| `categoryField` | Column to group rows by | `Crash_Year` |
| `seriesField` | Optional column that splits each category into series | `Crash_Severity` |
| `seriesValues` | Series to include, in order (empty for all) | `["Fatal", "Hospitalisation"]` |
| `seriesName` | Series name when there's no `seriesField` (default `Count`) | `Crashes` |
| `filters` | `{ field, values }` list; only rows matching every filter are counted | `[{ "field": "Crash_Severity", "values": ["Fatal"] }]` |
| `sort` | `category` (natural order, default) or `value` (highest total first) | `value` |
| `limit` | Maximum categories after sorting; `0` for all | `10` |

Live data replaces `categories` and `series`. Keep a saved copy in those fields: if the request fails or `dataSource` is invalid, the saved values are shown with a notice, or just the notice if there are none.

Editors never write SQL. Column names must be letters, digits and underscores, the resource ID must be a UUID, and values are sent as quoted literals. The request has a 10 second timeout and isn't cached, so each render makes one request; rely on Matrix page caching for busy pages.

The crash dataset is public. For a resource that needs an API key, set `DATA_QLD_API_TOKEN` in the component set's environment (or `component-service/.env` for the preview); it's sent as the `authorization` header from the server only.

The default example and the previews chart [Queensland road crash data](https://www.data.qld.gov.au/dataset/crash-data-from-queensland-roads/resource/e88943c0-5968-4972-a15f-38e120d72ec0):

| Preview | Chart |
|---|---|
| `default` | Area: total crashes by year |
| `line` | Line: fatal crashes by year |
| `pie` | Pie: crashes by severity |
| `column` | Column: crashes by police region |
| `multi-series-line` | Multi-series line: fatal, hospitalisation and minor-injury crashes by year |
| `bar` | Bar: top 10 local government areas by number of crashes |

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
