import fs from 'fs';
import path from 'path';

export const COMPONENT_TIERS = ['core', 'extended'];
export const COMPONENT_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export function pascalCase(name) {
  return name.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('');
}

export function componentServiceDir(libraryRoot) {
  return path.join(libraryRoot, 'dxp', 'component-service');
}

export function findComponents(libraryRoot) {
  const components = [];
  for (const tier of COMPONENT_TIERS) {
    const tierDir = path.join(componentServiceDir(libraryRoot), tier);
    if (!fs.existsSync(tierDir)) continue;
    for (const entry of fs.readdirSync(tierDir, { withFileTypes: true })) {
      const dir = path.join(tierDir, entry.name);
      if (entry.isDirectory() && fs.existsSync(path.join(dir, 'manifest.json'))) {
        components.push({ name: entry.name, tier, dir });
      }
    }
  }
  return components.sort((a, b) => a.name.localeCompare(b.name));
}
