// Small helpers for writing tests with Node's built-in test runner (node:test).
// Use them from any workspace package by adding "@matrix-cms/tests": "workspace:*"
// to its devDependencies, then: import { readJson } from "@matrix-cms/tests/helpers";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function findRepoRoot(start) {
  let dir = start;
  while (!existsSync(join(dir, "pnpm-workspace.yaml"))) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`No pnpm-workspace.yaml found above ${start}`);
    dir = parent;
  }
  return dir;
}

/** Absolute path to the monorepo root (the folder containing pnpm-workspace.yaml). */
export const repoRoot = findRepoRoot(dirname(fileURLToPath(import.meta.url)));

/** Absolute path for a path relative to the repo root. */
export const fromRoot = (...parts) => resolve(repoRoot, ...parts);

/** True if a file or folder exists (path relative to the repo root). */
export const exists = (path) => existsSync(fromRoot(path));

/** Read a text file (path relative to the repo root). */
export const readText = (path) => readFileSync(fromRoot(path), "utf8");

/** Read and parse a JSON file (path relative to the repo root). */
export const readJson = (path) => JSON.parse(readText(path));

/** The entries listed under `packages:` in pnpm-workspace.yaml, e.g. ["components", "patterns", "packages/*", "tests"]. */
export function workspaceGlobs() {
  const globs = [];
  let inPackages = false;
  for (const line of readText("pnpm-workspace.yaml").split("\n")) {
    if (/^\S/.test(line)) inPackages = line.startsWith("packages:");
    const item = inPackages && line.match(/^\s*-\s*["']?([^"'#]+?)["']?\s*(#.*)?$/);
    if (item) globs.push(item[1]);
  }
  return globs;
}

/**
 * Every workspace package as { dir, name, pkg }, where dir is relative to the repo root.
 * Supports the simple patterns this repo uses: "folder" and "folder/*".
 */
export function workspacePackages() {
  const dirs = workspaceGlobs().flatMap((glob) => {
    if (!glob.endsWith("/*")) return [glob];
    const parent = glob.slice(0, -2);
    if (!exists(parent)) return [];
    return readdirSync(fromRoot(parent), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `${parent}/${entry.name}`);
  });
  return dirs
    .filter((dir) => exists(`${dir}/package.json`))
    .map((dir) => {
      const pkg = readJson(`${dir}/package.json`);
      return { dir, name: pkg.name, pkg };
    });
}
