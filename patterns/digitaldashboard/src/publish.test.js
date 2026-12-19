import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const publisher = fileURLToPath(new URL("../scripts/publish.sh", import.meta.url));

test("publishing updates only the source branch's bundle and retires the standalone demo", (t) => {
  const root = mkdtempSync(join(tmpdir(), "digitaldashboard-publish-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const remote = join(root, "remote.git");
  git("init", "--bare", remote);
  git("init", "--initial-branch=demo");
  writeFileSync(join(root, "index.html"), "old demo");
  writeFileSync(join(root, "digitaldashboard.js"), "old bundle");
  git("add", "index.html", "digitaldashboard.js");
  git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Seed old demo");
  git("push", remote, "demo");

  const bundle = join(root, "bundle.js");
  for (const [branch, contents] of [["development", "dev v1"], ["uat", "uat v1"], ["main", "prod v1"], ["development", "dev v2"]]) {
    writeFileSync(bundle, contents);
    execFileSync("bash", [publisher, remote, branch, bundle], { stdio: "pipe" });
  }

  const published = (...args) => git("--git-dir", remote, ...args);
  assert.deepEqual(published("ls-tree", "--name-only", "demo").split("\n"), [
    "digitaldashboard.dev.min.js", "digitaldashboard.prod.min.js", "digitaldashboard.uat.min.js",
  ]);
  assert.equal(published("show", "demo:digitaldashboard.dev.min.js"), "dev v2");
  assert.equal(published("show", "demo:digitaldashboard.uat.min.js"), "uat v1");
  assert.equal(published("show", "demo:digitaldashboard.prod.min.js"), "prod v1");
  const head = published("rev-parse", "demo");
  const invalid = spawnSync("bash", [publisher, remote, "feature", bundle]);
  assert.notEqual(invalid.status, 0);
  assert.equal(published("rev-parse", "demo"), head);
});
