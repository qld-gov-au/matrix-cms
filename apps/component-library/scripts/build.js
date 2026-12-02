#!/usr/bin/env node

import * as esbuild from 'esbuild';
import * as sass from 'sass';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(__dirname, '..');
const distDir = path.join(appRoot, 'dist');
const projectRoot = path.join(appRoot, '..', '..');

async function build() {
  console.log('Building component library...');

  // Create dist directory if it doesn't exist
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  try {
    // Build SCSS to CSS with proper load paths
    console.log('  → Compiling styles...');
    const scssResult = sass.compile(path.join(appRoot, 'src/styles/main.scss'), {
      style: 'compressed',
      loadPaths: [
        path.join(projectRoot, 'packages'),
        path.join(projectRoot, 'apps/component-library')
      ],
      silenceDeprecations: ['import']
    });
    fs.writeFileSync(path.join(distDir, 'main.css'), scssResult.css);

    // Build JavaScript with esbuild
    console.log('  → Bundling scripts...');
    await esbuild.build({
      entryPoints: [path.join(appRoot, 'src/scripts/main.js')],
      bundle: true,
      outfile: path.join(distDir, 'main.js'),
      format: 'esm',
      minify: true,
      sourcemap: false,
      platform: 'browser',
      target: ['es2020']
    });

    // Copy component manifests
    console.log('  → Copying component manifests...');
    const componentsDir = path.join(appRoot, 'dxp/component-service');
    if (fs.existsSync(componentsDir)) {
      fs.readdirSync(componentsDir).forEach(component => {
        const manifestPath = path.join(componentsDir, component, 'manifest.json');
        if (fs.existsSync(manifestPath)) {
          const destDir = path.join(distDir, 'components', component);
          fs.mkdirSync(destDir, { recursive: true });
          fs.copyFileSync(manifestPath, path.join(destDir, 'manifest.json'));
        }
      });
    }

    console.log('Build complete!\n');
    console.log('Output:');
    console.log(`  - ${path.relative(appRoot, path.join(distDir, 'main.css'))}`);
    console.log(`  - ${path.relative(appRoot, path.join(distDir, 'main.js'))}`);
    console.log(`  - ${path.relative(appRoot, path.join(distDir, 'components'))}`);
  } catch (error) {
    console.error('Build failed:', error.message);
    process.exit(1);
  }
}

build();
