// Standard Matrix CMS checks: the monorepo setup every project relies on.
// Add your own project's tests as new *.test.js files next to this one, or in your apps.

import assert from "node:assert/strict";
import { test } from "node:test";
import { exists, readJson, readText, workspaceGlobs, workspacePackages } from "./helpers.js";

const rootPkg = readJson("package.json");

test("root package.json is private and pins a pnpm version", () => {
  assert.equal(rootPkg.private, true, "root package.json should have \"private\": true");
  assert.match(rootPkg.packageManager ?? "", /^pnpm@\d+\.\d+\.\d+/, "set packageManager, e.g. \"pnpm@10.5.2\"");
});

test("root package.json has the standard scripts", () => {
  for (const script of ["dev", "build", "lint", "test"]) {
    assert.ok(rootPkg.scripts?.[script], `missing root script "${script}"`);
  }
});

test("every `turbo run` script has a matching task in turbo.json", () => {
  const tasks = Object.keys(readJson("turbo.json").tasks ?? {});
  for (const [script, command] of Object.entries(rootPkg.scripts ?? {})) {
    const task = command.match(/turbo run (\S+)/)?.[1];
    if (task) assert.ok(tasks.includes(task), `script "${script}" runs turbo task "${task}", which isn't in turbo.json`);
  }
});

test("pnpm-workspace.yaml includes the component service, nested patterns, packages and tests", () => {
  const globs = workspaceGlobs();
  for (const glob of ["component-service", "patterns/*", "packages/*", "tests"]) {
    assert.ok(globs.includes(glob), `pnpm-workspace.yaml should list "${glob}"`);
  }
  const packages = new Map(workspacePackages().map(({ dir, name }) => [dir, name]));
  assert.ok(packages.has("component-service"), "the component service must be a workspace package");
  assert.equal(packages.get("patterns/digitaldashboard"), "@matrix-cms/digitaldashboard");
});

test("pnpm-lock.yaml is committed", () => {
  assert.ok(exists("pnpm-lock.yaml"), "run pnpm install and commit pnpm-lock.yaml");
});

test("workspace packages have unique names", () => {
  const seen = new Map();
  for (const { dir, name } of workspacePackages()) {
    assert.ok(name, `${dir}/package.json has no "name"`);
    assert.ok(!seen.has(name), `"${name}" is used by both ${seen.get(name)} and ${dir}`);
    seen.set(name, dir);
  }
});

test("workspace: dependencies point at packages in this repo", () => {
  const packages = workspacePackages();
  const names = new Set(packages.map((p) => p.name));
  for (const { dir, pkg } of packages) {
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
    for (const [dep, version] of Object.entries(deps)) {
      if (String(version).startsWith("workspace:")) {
        assert.ok(names.has(dep), `${dir} depends on "${dep}", which isn't a workspace package`);
      }
    }
  }
});

test(".gitignore excludes dependencies, build output and env files", () => {
  const ignored = readText(".gitignore").split("\n").map((line) => line.trim());
  for (const entry of ["node_modules/", "dist/", ".env"]) {
    assert.ok(ignored.includes(entry), `.gitignore should include "${entry}"`);
  }
});

test("README.md exists and starts with a title", () => {
  assert.match(readText("README.md"), /^# \S/, "README.md should start with a \"# Title\" line");
});
