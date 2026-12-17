# @matrix-cms/highcharts

A reusable, vanilla JavaScript wrapper for Highcharts that provides easy chart creation and management.

## Features

- **Framework-agnostic**: Pure JavaScript, works with any framework or vanilla JS
- **Simple API**: Easy-to-use functions for creating and updating charts
- **Chart Manager**: Built-in chart lifecycle management
- **Accessible by default**: Highcharts accessibility module included
- **Themed**: Matrix CMS light/dark theme from the design tokens
- **Type-safe**: Supports both JavaScript and TypeScript

## Installation

```bash
pnpm add @matrix-cms/highcharts
```

## Quick Start

```javascript
import { createChart } from '@matrix-cms/highcharts';

const container = document.getElementById('chart-container');
const chart = createChart(container, {
  type: 'line',
  title: 'Monthly Sales',
  series: [{
    name: 'Sales',
    data: [100, 150, 120, 200, 180]
  }]
});
```

## API Overview

### createChart(container, options)

Creates a single chart instance.

```javascript
const chart = createChart(document.getElementById('chart'), {
  type: 'line',
  title: 'My Chart',
  series: [{ name: 'Data', data: [1, 2, 3, 4, 5] }]
});

// Update the chart
chart.update({ title: 'Updated' });

// Clean up
chart.destroy();
```

### createChartManager()

Manages multiple charts at once.

```javascript
const manager = createChartManager();

const chart1 = manager.create(elem1, { type: 'bar', title: 'Chart 1' });
const chart2 = manager.create(elem2, { type: 'pie', title: 'Chart 2' });

manager.destroyAll();
```

### createResponsiveChart(container, options)

Creates a chart that adapts to screen size.

```javascript
const chart = createResponsiveChart(container, {
  type: 'line',
  title: 'Mobile-Friendly'
});
```

### Accessibility

The Highcharts accessibility module is always loaded. Add a screen reader summary with `description`, or pass any `accessibility` options.

```javascript
createChart(container, { title: 'Sales', description: 'Sales rose 80% over five months.', series });
```

### Themes

Charts use the Matrix CMS theme built from `@matrix-cms/design-tokens`. Pick a mode, override it, or opt out:

```javascript
import { createChart, getPalette } from '@matrix-cms/highcharts';

createChart(container, { series });                  // light (default)
createChart(container, { mode: 'dark', series });    // dark
createChart(container, { theme: false, series });    // plain Highcharts
const { categorical, diverging, monochromatic } = getPalette('light');
```

## Supported Chart Types

Line, Bar, Column, Area, Pie, Scatter, Bubble, Heatmap, TreeMap, and all other Highcharts types.

## Documentation

For complete documentation, examples, and framework integration guides, see:

- Main Documentation: `docs/highcharts.md`
- Working Examples: [`patterns/vue-chart/src/highcharts-examples.js`](../../patterns/vue-chart/src/highcharts-examples.js)
- Official Highcharts Docs: https://www.highcharts.com/docs

## Testing

```bash
pnpm test
```

## See Also

- [Complete Highcharts Documentation](../../docs/highcharts.md)
- [Highcharts Official Docs](https://www.highcharts.com/docs)
- [Highcharts Gallery](https://www.highcharts.com/demo)
