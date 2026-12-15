<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Creating a package

A package is shared code that lives in `packages/` and can be used by the apps under `patterns/`, the library in `component-service/`, or other packages. Use one when two or more apps need the same code, such as helpers, constants or UI components.

Matrix CMS includes an example, [`packages/utils`](../packages/utils) (`@matrix-cms/utils`), built with the steps below and used by the [demo app](apps.md). This guide creates a package called `@my-project/utils`. Replace `my-project` and `utils` with your own names.

## 1. Create the folder and `package.json`

```bash
mkdir -p packages/utils/src
```

Create `packages/utils/package.json`:

```json
{
  "name": "@my-project/utils",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./src/index.js"
  },
  "scripts": {
    "test": "node --test"
  }
}
```

- **`name`** is how apps import the package. It must be unique in the repository, and `pnpm test` checks this.
- **`private: true`** stops it being published to npm by accident.
- **`exports`** is the file apps get when they import the package.

Also add a `packages/utils/README.md` saying what the package does and how to use it. [`packages/utils/README.md`](../packages/utils/README.md) is an example.

## 2. Write the code

Create `packages/utils/src/index.js`:

```js
export function formatDate(date) {
  return new Intl.DateTimeFormat("en-AU", { dateStyle: "long" }).format(date);
}
```

## 3. Add a test

Create `packages/utils/src/index.test.js`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate } from "./index.js";

test("formatDate uses Australian format", () => {
  assert.equal(formatDate(new Date(2026, 0, 31)), "31 January 2026");
});
```

`node --test` finds files ending in `.test.js`. See [Tests](tests.md) for more.

## 4. Install and run the tests

From the repository root:

```bash
pnpm install
pnpm test
```

`pnpm install` registers the new package with the workspace. Run it whenever you add a package or change a `package.json`.

## 5. Use it in an app

Add the package to the app's `package.json`. `workspace:*` means "use the copy in this repository":

```json
{
  "dependencies": {
    "@my-project/utils": "workspace:*"
  }
}
```

Run `pnpm install` again, then import it in the app:

```js
import { formatDate } from "@my-project/utils";
```

Changes to the package show up in the app straight away; there's nothing to publish or rebuild.

## Optional: adding a build step

The package above has no build step: apps use the source files directly, and Vite compiles them as part of the app. That's the simplest option and works for most packages.

Add a build only if the package needs one, for example if it's written in TypeScript and used outside Vite. To build it with Vite:

1. Install Vite in the package:

   ```bash
   pnpm --filter @my-project/utils add -D vite
   ```

2. Create `packages/utils/vite.config.js`:

   ```js
   import { defineConfig } from "vite";

   export default defineConfig({
     build: {
       lib: { entry: "src/index.js", formats: ["es"], fileName: "index" },
     },
   });
   ```

3. In `packages/utils/package.json`, add a `build` script and point `exports` at the build output:

   ```json
   "exports": {
     ".": "./dist/index.js"
   },
   "scripts": {
     "build": "vite build",
     "test": "node --test"
   }
   ```

`pnpm build` now builds packages before the apps that use them, and `pnpm test` builds them before running tests. `dist/` is ignored by Git.

## Packages in your fork

Matrix CMS's own `packages/` are shared tooling that comes with [updates](updating.md). Packages you add in your project are yours; give them your own names (for example `@my-project/...`) so they never clash with Matrix CMS's.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
