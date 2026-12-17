import assert from 'assert';

// Test the module exports exist and are functions
{
  const module = await import('./src/index.js');
  
  assert(typeof module.createChart === 'function', 'createChart should be exported');
  assert(typeof module.createChartManager === 'function', 'createChartManager should be exported');
  assert(typeof module.createResponsiveChart === 'function', 'createResponsiveChart should be exported');
  assert(module.Highcharts !== undefined, 'Highcharts should be re-exported');
  
  console.log('✓ Module exports test passed');
}

// Test: createChartManager creates a manager with correct API
{
  const module = await import('./src/index.js');
  const manager = module.createChartManager();
  
  assert(typeof manager.create === 'function', 'Manager should have create method');
  assert(typeof manager.get === 'function', 'Manager should have get method');
  assert(typeof manager.getAll === 'function', 'Manager should have getAll method');
  assert(typeof manager.destroy === 'function', 'Manager should have destroy method');
  assert(typeof manager.destroyAll === 'function', 'Manager should have destroyAll method');
  assert(typeof manager.count === 'function', 'Manager should have count method');
  assert(manager.count() === 0, 'Initial manager should have no charts');
  
  console.log('✓ Chart manager API test passed');
}

// Test: accessibility module is registered on the exported Highcharts instance
{
  const { Highcharts } = await import('./src/index.js');

  assert(Highcharts.defaultOptions.accessibility, 'Accessibility module should be loaded');
  assert.notStrictEqual(Highcharts.defaultOptions.accessibility.enabled, false, 'Accessibility should be enabled by default');

  console.log('✓ Accessibility module test passed');
}

// Test: theme is built from the design tokens for both modes
{
  const { getTheme, getPalette, themeModes } = await import('./src/index.js');

  assert.deepStrictEqual(themeModes, ['light', 'dark']);
  const light = getTheme();
  const dark = getTheme('dark');
  assert.strictEqual(light.chart.backgroundColor, '#F5F5F5');
  assert.strictEqual(dark.chart.backgroundColor, '#131212');
  assert.strictEqual(light.colors.length, 14);
  assert.strictEqual(light.colors[0], '#005EB8', 'Categorical colours should be ordered 01, 02, ...');
  assert.strictEqual(light.colors[9], '#EF5406');
  assert.match(light.pane.background.backgroundColor, /^rgba\(255, 255, 255, 0\.7\)$/);
  assert.strictEqual(getPalette('dark').monochromatic.length, 12);
  assert.throws(() => getTheme('sepia'), /Unknown theme mode/);

  console.log('✓ Design token theme test passed');
}

// Test: charts get the theme by default, with chart options taking precedence
{
  const { createChart, Highcharts } = await import('./src/index.js');
  const configs = [];
  const original = Highcharts.chart;
  Highcharts.chart = (_el, config) => {
    configs.push(config);
    return { update: config => configs.push(config) };
  };
  try {
    createChart({}, { series: [] });
    const chart = createChart({}, { mode: 'dark', colors: ['#000000'], series: [] });
    chart.update({ title: 'Updated' });
    createChart({}, { theme: false, series: [] });
  } finally {
    Highcharts.chart = original;
  }

  const [lightConfig, darkConfig, updatedConfig, plainConfig] = configs;
  assert.strictEqual(lightConfig.chart.backgroundColor, '#F5F5F5');
  assert.strictEqual(darkConfig.chart.backgroundColor, '#131212');
  assert.deepStrictEqual(darkConfig.colors, ['#000000']);
  assert.strictEqual(updatedConfig.chart.backgroundColor, '#131212', 'update() should keep the chart mode');
  assert.strictEqual(plainConfig.chart.backgroundColor, undefined, 'theme: false should opt out');

  console.log('✓ Default theme test passed');
}

console.log('\n✅ All tests passed!');


