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

console.log('\n✅ All tests passed!');


