import fs from 'node:fs';
import path from 'node:path';
import { appRoot } from './library.js';

/** Copies src/ into a throwaway library: an empty core/ tier and an extended/placeholder-fixture .gitkeep folder. Fixtures never touch the real components. Lives in appRoot so node_modules resolve. */
export function tempLibrary(t) {
  const root = fs.mkdtempSync(path.join(appRoot, '.test-library-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ['scripts', 'styles']) {
    fs.cpSync(path.join(appRoot, 'src', dir), path.join(root, 'src', dir), { recursive: true });
  }
  fs.mkdirSync(path.join(root, 'dxp', 'component-service', 'core'), { recursive: true });
  fs.mkdirSync(path.join(root, 'dxp', 'component-service', 'extended', 'placeholder-fixture'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dxp', 'component-service', 'extended', 'placeholder-fixture', '.gitkeep'), '');
  return root;
}
