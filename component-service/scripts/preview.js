import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { appRoot, buildLibrary } from './library.js';

const require = createRequire(import.meta.url);
const cli = require.resolve('@squiz/dxp-cli-next/bin/dxp.js');
const build = () => buildLibrary({ production: false });

try {
  process.loadEnvFile(path.join(appRoot, '.env'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

await build();

const preview = spawn(process.execPath, [
  cli, 'cmp', 'dev-ui', './dist/components', '--port', process.env.DXP_UI_PORT ?? '3300'
], { cwd: appRoot, stdio: 'inherit' });

let timer;
let rebuilding = false;
let rebuildQueued = false;
let closed = false;

async function rebuild() {
  if (closed) return;
  if (rebuilding) {
    rebuildQueued = true;
    return;
  }
  rebuilding = true;
  do {
    rebuildQueued = false;
    try {
      await build();
    } catch (error) {
      console.error('Component preview rebuild failed:', error);
    }
  } while (rebuildQueued && !closed);
  rebuilding = false;
}

const watchers = ['src/scripts', 'src/styles', 'dxp'].map((dir) =>
  watch(path.join(appRoot, dir), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 100);
  })
);

function close() {
  closed = true;
  clearTimeout(timer);
  for (const watcher of watchers) watcher.close();
}

preview.once('error', (error) => {
  console.error('Could not start Squiz Component Service preview:', error);
  process.exitCode = 1;
  close();
});
preview.once('exit', (code, signal) => {
  if (!closed) {
    console.error(`Squiz preview exited unexpectedly (${signal ?? `exit code ${code}`}).`);
    process.exitCode = code || 1;
  }
  close();
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    close();
    preview.kill(signal);
  });
}
