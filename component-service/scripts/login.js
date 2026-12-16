import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseEnv } from 'node:util';

let config = {};
try {
  config = parseEnv(readFileSync(new URL('../../.env', import.meta.url), 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const tenant = (process.env.SQUIZ_DXP_TENANT_ID ?? config.SQUIZ_DXP_TENANT_ID)?.trim();

if (!tenant) {
  console.error('Set SQUIZ_DXP_TENANT_ID in the repository root .env file or export it.');
  process.exit(1);
}

const require = createRequire(import.meta.url);
const cli = require.resolve('@squiz/dxp-cli-next/bin/dxp.js');
const args = [cli, 'auth', 'login', '--tenant', tenant];
const baseUrl = (process.env.DXP_BASE_URL ?? config.DXP_BASE_URL)?.trim();
if (baseUrl) args.push('--dxp-base-url', baseUrl);

const login = spawnSync(process.execPath, args, { stdio: 'inherit' });

if (login.error) throw login.error;
process.exitCode = login.status ?? 1;
