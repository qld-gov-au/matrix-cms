#!/usr/bin/env node

import path from 'path';
import { appRoot, buildLibrary } from './library.js';

console.log('Building component library...');
try {
  const components = await buildLibrary({ production: true });
  console.log('Build complete!\n');
  console.log('Output:');
  console.log('  - dist/main.css');
  console.log('  - dist/main.js');
  for (const component of components) {
    console.log(`  - ${path.relative(appRoot, path.join(appRoot, 'dist/components', component.name))}/ (${component.tier})`);
  }
} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}
