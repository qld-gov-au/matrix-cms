<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Highcharts Package

A reusable, vanilla JavaScript wrapper for Highcharts that provides easy chart creation and management across your applications.

## Overview

The @matrix-cms/highcharts package is a lightweight abstraction over Highcharts that simplifies common charting tasks while maintaining full access to Highcharts' powerful features.

**Location:** `packages/highcharts/`

## Features

- **Framework-agnostic**: Pure JavaScript, works with Vue, React, Svelte, or vanilla JS
- **Simple API**: Easy-to-use functions that wrap Highcharts complexity
- **Chart Manager**: Built-in lifecycle management for multiple charts
- **Full Compatibility**: All Highcharts options and features are supported
- **Responsive**: Charts automatically adapt to screen size changes
- **Well-tested**: Includes unit tests and working examples
- **Production-ready**: Proper error handling and memory management

## Quick Start

### Installation

From the repository root:

```bash
pnpm install
```

This installs the `highcharts` dependency for the package.

### Basic Usage

```javascript
import { createChart } from '@matrix-cms/highcharts';

const chart = createChart(document.getElementById('my-chart'), {
  type: 'line',
  title: 'Monthly Sales',
  series: [{
    name: 'Revenue',
    data: [100, 150, 120, 200, 180]
  }],
  xAxis: {
    categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May']
  }
});
```

## API Reference

### createChart(container, options)

Creates a single chart instance with an easy API.

**Parameters:**
- `container` (HTMLElement): DOM element where the chart will render
- `options` (Object): Highcharts configuration object

**Returns:** Chart instance with methods:
- `update(newOptions)` - Update chart configuration
- `destroy()` - Clean up and remove the chart
- `redraw()` - Force chart redraw
- `getSeries()` - Get all series data
- `addSeries(seriesOptions)` - Add a new series to the chart
- `removeSeries(index)` - Remove a series by index
- `getHighcharts()` - Access the underlying Highcharts instance

**Example:**

```javascript
const chart = createChart(document.getElementById('chart'), {
  type: 'bar',
  title: 'Revenue by Region',
  series: [{
    name: 'Revenue',
    data: [25000, 35000, 28000, 42000]
  }],
  xAxis: {
    categories: ['North', 'South', 'East', 'West']
  }
});

// Update the chart
chart.update({
  title: 'Updated Revenue'
});

// Add new series
chart.addSeries({
  name: 'Expenses',
  data: [5000, 8000, 7000, 10000]
});

// Clean up when done
chart.destroy();
```

### createChartManager()

Creates a manager instance for handling multiple charts with a simple API.

**Returns:** Manager object with methods:
- `create(container, options, id)` - Create and register a new chart
- `get(id)` - Get a chart by ID
- `getAll()` - Get all managed charts as a Map
- `destroy(id)` - Destroy a specific chart by ID
- `destroyAll()` - Destroy all managed charts
- `count()` - Get the number of managed charts

**Example:**

```javascript
import { createChartManager } from '@matrix-cms/highcharts';

const manager = createChartManager();

// Create multiple charts
const chart1 = manager.create(
  document.getElementById('chart1'),
  { type: 'line', title: 'Chart 1' },
  'chart-1'
);

const chart2 = manager.create(
  document.getElementById('chart2'),
  { type: 'bar', title: 'Chart 2' },
  'chart-2'
);

// Get and update a specific chart
const myChart = manager.get('chart-1');
myChart.update({ title: 'Updated Chart 1' });

// Destroy all charts
manager.destroyAll();
```

### createResponsiveChart(container, options)

Creates a chart that automatically adapts to screen size changes.

**Parameters:** Same as `createChart()`

**Returns:** Chart instance (same as `createChart()`)

**Example:**

```javascript
import { createResponsiveChart } from '@matrix-cms/highcharts';

const chart = createResponsiveChart(document.getElementById('responsive'), {
  type: 'line',
  title: 'Mobile-Friendly Chart',
  series: [{
    name: 'User Growth',
    data: [100, 150, 200, 280, 350]
  }]
});
```

## Accessibility

The Highcharts [accessibility module](https://www.highcharts.com/docs/accessibility/accessibility-module) is loaded automatically, so every chart gets screen reader descriptions, keyboard navigation and ARIA markup. Use `description` as a shortcut for `accessibility.description`, or pass any [accessibility options](https://api.highcharts.com/highcharts/accessibility) directly:

```javascript
createChart(container, {
  type: 'column',
  title: 'Rainfall by month',
  description: 'Rainfall peaked in February at 120mm.',
  accessibility: {
    keyboardNavigation: { enabled: true }
  },
  series: [{ name: 'Rainfall', data: [80, 120, 60] }]
});
```

## Themes

Every chart uses the Matrix CMS theme, built from the Figma design tokens in [`packages/design-tokens/tokens`](../packages/design-tokens/tokens). It sets the background, text, grid and axis colours and uses the categorical palette for series colours. Options you pass to a chart always take precedence over the theme.

The tokens come in two modes. Charts use `light` unless you set `mode: 'dark'`. `update()` keeps a chart's mode unless you pass a new one.

```javascript
import { createChart } from '@matrix-cms/highcharts';

createChart(container, { mode: 'dark', title: 'Dark chart', series: [{ data: [1, 3, 2] }] });
```

Set `theme` to your own options object to replace the theme for one chart, or to `false` to use plain Highcharts defaults.

The diverging and monochromatic scales are available from `getPalette(mode)`, for example for heatmap colour axes:

```javascript
import { createChart, getPalette } from '@matrix-cms/highcharts';

const { monochromatic } = getPalette('light');
createChart(container, {
  type: 'heatmap',
  colorAxis: { stops: monochromatic.map((color, i) => [i / (monochromatic.length - 1), color]) },
  series
});
```

`getTheme(mode)` returns the theme's Highcharts options, and `themeModes` lists the available modes.

To update the theme, re-export `Light.tokens.json` and `Dark.tokens.json` from Figma into `packages/design-tokens/tokens`. The `Color/General`, `Color/Categorical`, `Color/Diverging` and `Color/Monochromatic` groups are required.

## Supported Chart Types

All standard Highcharts types are supported:

- **line** - Line charts and time series
- **bar** - Horizontal bar charts
- **column** - Vertical bar/column charts
- **area** - Area charts, with optional stacking
- **pie** - Pie and donut charts
- **scatter** - Scatter plots
- **bubble** - Bubble charts
- **heatmap** - Heat maps
- **treemap** - Tree maps
- ...and all other Highcharts chart types

## Configuration

### Basic Example

```javascript
createChart(container, {
  type: 'line',
  title: 'My Chart',
  subtitle: 'Optional subtitle',
  series: [{
    name: 'Series Name',
    data: [1, 2, 3, 4, 5]
  }],
  xAxis: {
    categories: ['A', 'B', 'C', 'D', 'E']
  },
  yAxis: {
    title: { text: 'Y Values' }
  },
  legend: {
    enabled: true,
    layout: 'horizontal'
  }
});
```

### Styling

```javascript
createChart(container, {
  type: 'column',
  title: 'Styled Chart',
  colors: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
  chart: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10
  },
  plotOptions: {
    column: {
      colorByPoint: true,
      dataLabels: {
        enabled: true,
        format: '{point.y}'
      }
    }
  }
});
```

### Tooltip Configuration

```javascript
createChart(container, {
  type: 'line',
  title: 'Interactive Chart',
  tooltip: {
    shared: true,
    crosshairs: true,
    formatter: function() {
      return '<b>' + this.x + '</b><br/>' +
             this.series.name + ': ' + this.y;
    }
  }
});
```

## Framework Integration

Since this is vanilla JavaScript, it integrates seamlessly with any framework.

### Vue 3

```javascript
import { createChart } from '@matrix-cms/highcharts';

export default {
  mounted() {
    this.chart = createChart(this.$refs.container, {
      type: 'line',
      title: 'Vue Chart',
      series: [{ name: 'Data', data: [1, 2, 3] }]
    });
  },
  beforeUnmount() {
    if (this.chart) this.chart.destroy();
  }
}
```

### React

```javascript
import { useEffect, useRef } from 'react';
import { createChart } from '@matrix-cms/highcharts';

export function MyChart() {
  const ref = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (ref.current) {
      chartRef.current = createChart(ref.current, {
        type: 'line',
        title: 'React Chart',
        series: [{ name: 'Data', data: [1, 2, 3] }]
      });
    }

    return () => {
      if (chartRef.current) chartRef.current.destroy();
    };
  }, []);

  return <div ref={ref} style={{ width: '100%', height: '400px' }} />;
}
```

### Svelte

```svelte
<script>
  import { onMount } from 'svelte';
  import { createChart } from '@matrix-cms/highcharts';

  let container;
  let chart;

  onMount(() => {
    chart = createChart(container, {
      type: 'line',
      title: 'Svelte Chart',
      series: [{ name: 'Data', data: [1, 2, 3] }]
    });

    return () => chart?.destroy();
  });
</script>

<div bind:this={container} />
```

### Vanilla JavaScript

```javascript
import { createChart } from '@matrix-cms/highcharts';

document.addEventListener('DOMContentLoaded', () => {
  const chart = createChart(document.getElementById('chart'), {
    type: 'line',
    title: 'Plain JS Chart',
    series: [{ name: 'Data', data: [1, 2, 3] }]
  });
});
```

## Examples

### Multiple Series Comparison

```javascript
const chart = createChart(document.getElementById('chart'), {
  type: 'line',
  title: 'Revenue Comparison',
  series: [
    { name: '2023', data: [100, 150, 120, 200, 180, 220] },
    { name: '2024', data: [120, 180, 140, 230, 210, 250] }
  ],
  xAxis: {
    categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
  }
});
```

### Pie Chart

```javascript
const chart = createChart(document.getElementById('chart'), {
  type: 'pie',
  title: 'Market Share',
  series: [{
    data: [
      { name: 'Company A', y: 45 },
      { name: 'Company B', y: 30 },
      { name: 'Company C', y: 15 },
      { name: 'Company D', y: 10 }
    ]
  }],
  plotOptions: {
    pie: {
      dataLabels: {
        enabled: true,
        format: '<b>{point.name}</b>: {point.percentage:.1f}%'
      }
    }
  }
});
```

### Stacked Area Chart

```javascript
const chart = createChart(document.getElementById('chart'), {
  type: 'area',
  title: 'User Growth',
  series: [
    { name: 'Free Users', data: [100, 150, 200, 280, 350, 420, 500] },
    { name: 'Premium Users', data: [10, 20, 35, 55, 85, 130, 180] }
  ],
  xAxis: {
    categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7']
  },
  plotOptions: {
    area: {
      stacking: 'normal'
    }
  }
});
```

## Working Examples

The demo app includes comprehensive, working examples. See:
- File: [`patterns/vue-chart/src/highcharts-examples.js`](../patterns/vue-chart/src/highcharts-examples.js)

Examples demonstrate:
1. Basic line charts
2. Bar charts
3. Pie charts
4. Multiple series comparison
5. Styled area charts
6. Managing multiple charts
7. Responsive charts
8. Dynamic data updates

## Usage in Your App

To use the package in your application:

1. Add to your app's `package.json`:
   ```json
   {
     "dependencies": {
       "@matrix-cms/highcharts": "workspace:*"
     }
   }
   ```

2. Install dependencies from repository root:
   ```bash
   pnpm install
   ```

3. Import and use in your code:
   ```javascript
   import { createChart } from '@matrix-cms/highcharts';

   const chart = createChart(containerElement, options);
   ```

## Testing

Run the package tests:

```bash
pnpm --filter @matrix-cms/highcharts test
```

Tests verify:
- Module exports are correct functions
- Chart manager API functions properly
- Error handling works as expected

## Commands

From the repository root:

```bash
# Install all dependencies
pnpm install

# Run the demo app with Highcharts integration
pnpm --filter @matrix-cms/demo dev

# Build the demo app
pnpm --filter @matrix-cms/demo build

# Run tests for the highcharts package
pnpm --filter @matrix-cms/highcharts test

# Run all tests in the monorepo
pnpm test

# Run linting across the monorepo
pnpm lint
```

## Implementation Details

The package provides a simplified wrapper around Highcharts with these key benefits:

- Automatic configuration normalization
- Simplified API for common tasks
- Chart lifecycle management
- Multiple chart handling
- Memory cleanup via destroy()

All Highcharts configuration options are still fully supported by passing them in the options object.

## Advanced Usage

For advanced use cases, access the underlying Highcharts instance:

```javascript
const chart = createChart(container, options);
const hc = chart.getHighcharts();

// Use any Highcharts API method directly
hc.reflow();
hc.print();
```

You can also import Highcharts directly:

```javascript
import { Highcharts } from '@matrix-cms/highcharts';

// Use Highcharts directly if needed
const License = Highcharts.License;
```

## Resources

- Highcharts Official Documentation: https://www.highcharts.com/docs
- Highcharts Gallery: https://www.highcharts.com/demo
- Highcharts Configuration API: https://api.highcharts.com/highcharts/

## Notes

- Charts require a DOM element to render; ensure the container exists before creating a chart
- Always call `destroy()` on charts when they are no longer needed to prevent memory leaks
- The package is framework-agnostic but works best when integrated with your framework's lifecycle hooks
- All Highcharts licensing applies to this package

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
