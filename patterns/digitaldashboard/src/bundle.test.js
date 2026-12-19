import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "vite";

test("the production embed ships one self-contained JavaScript module", async (t) => {
  const outDir = await mkdtemp(join(tmpdir(), "digitaldashboard-build-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));

  const outputs = await build({
    root: fileURLToPath(new URL("../", import.meta.url)),
    logLevel: "silent",
    build: { outDir },
  });

  assert.deepEqual(await readdir(outDir), ["digitaldashboard.js"]);
  const [result] = Array.isArray(outputs) ? outputs : [outputs];
  const [bundle] = result.output;
  assert.deepEqual(bundle.imports, []);
  assert.deepEqual(bundle.dynamicImports, []);
  assert.match(await readFile(join(outDir, "digitaldashboard.js"), "utf8"), /Digital Projects Dashboard/);
});
