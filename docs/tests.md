<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Tests

`pnpm test` runs every workspace package's `test` script through Turborepo, using Node's built-in test runner (no extra dependencies).

- [`tests/src/project-kit.test.js`](../tests/src/project-kit.test.js) — standard checks that the monorepo setup is intact: root scripts, `turbo.json` tasks, workspace config, unique package names, lockfile and `.gitignore`.
- [`tests/src/helpers.js`](../tests/src/helpers.js) — small helpers for your own tests: `repoRoot`, `fromRoot`, `exists`, `readText`, `readJson`, `workspaceGlobs` and `workspacePackages`.

To add your own tests, either add `*.test.js` files to `tests/src/`, or give an app its own tests:

```jsonc
// apps/web/package.json
{
  "scripts": { "test": "node --test" },
  "devDependencies": { "@project-kit/tests": "workspace:*" }
}
```

```js
// apps/web/src/web.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { readJson } from "@project-kit/tests/helpers";

test("web app is private", () => {
  assert.equal(readJson("apps/web/package.json").private, true);
});
```

Run `pnpm install` after adding the dependency.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
