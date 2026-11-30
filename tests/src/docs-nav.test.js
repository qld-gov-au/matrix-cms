// Checks for the docs navigation system (docs/utils/sync-docs-nav.mjs).

import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";
import { exists, fromRoot, readText } from "./helpers.js";

const { syncDocsNav, withDocsNav } = await import(pathToFileURL(fromRoot("docs/utils/sync-docs-nav.mjs")).href);
const docsPages = exists("docs") ? readdirSync(fromRoot("docs")).filter((name) => name.endsWith(".md")) : [];

test("docs pages have navigation links", () => {
  const stale = syncDocsNav(fromRoot("docs"), { write: false });
  assert.deepEqual(stale, [], "run `pnpm docs:nav` to add navigation links");
});

test("docs pages are linked from README.md", () => {
  const readme = readText("README.md");
  for (const page of docsPages) {
    assert.ok(readme.includes(`(docs/${page}`), `add a link to docs/${page} in the README.md Documentation list`);
  }
});

test("docs nav is added once, keeps page content and doesn't change on rerun", () => {
  const page = "# Title\n\nSome text.\n";
  const once = withDocsNav(page);
  assert.equal(withDocsNav(once), once);
  assert.equal(once.match(/Back to Docs Index/g).length, 2);
  assert.ok(once.includes(page.trim()));
});

test("docs nav replaces stale links instead of duplicating them", () => {
  const dir = mkdtempSync(join(tmpdir(), "docs-nav-"));
  try {
    const stale = "<!-- DOCS_NAV_START -->\nold link\n<!-- DOCS_NAV_END -->\n# Page\n";
    writeFileSync(join(dir, "page.md"), stale);
    writeFileSync(join(dir, "notes.txt"), "not markdown");
    assert.equal(syncDocsNav(dir).length, 1);
    const updated = readFileSync(join(dir, "page.md"), "utf8");
    assert.ok(!updated.includes("old link"));
    assert.equal(updated, withDocsNav("# Page"));
    assert.deepEqual(syncDocsNav(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
