<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Creating an app

An app is something you run or deploy, such as a website. Each app lives in its own folder under [`patterns/`](../patterns/). Turborepo discovers these packages from `pnpm-workspace.yaml`. Each app's dev task is separate from the Squiz preview in `component-service/`.

The [Vue chart demo](../patterns/vue-chart/) is an example. Adapt it in your fork, or use the steps below to add another app.

## 1. Create the app

From the repository root:

```bash
pnpm create vite@latest patterns/web --template vue --no-interactive
```

This creates a [Vite](https://vite.dev/) app using Vue. For something else, change the template, for example `--template react`, or `--template vanilla` for plain JavaScript with no framework. Run it without `--template` and `--no-interactive` to pick one from a list.

Your page goes in `src/App.vue`. See the [demo's `App.vue`](../patterns/vue-chart/src/App.vue) for an example.

## 2. Tidy it up

1. In `patterns/web/package.json`, rename the app so the name is unique in the repository:

   ```json
   "name": "@my-project/web",
   ```

2. Remove any generated app-level ignore and editor settings that duplicate the root configuration.

3. Use the [demo README](../patterns/vue-chart/README.md) as an example for documenting your app and its deployment.

4. Optional: if the app will be served from a sub-folder (like GitHub Pages at `https://OWNER.github.io/REPO/`), add `base: "./"` to `patterns/web/vite.config.js`:

   ```js
   import vue from "@vitejs/plugin-vue";
   import { defineConfig } from "vite";

   export default defineConfig({
     plugins: [vue()],
     base: "./",
   });
   ```

   `base: "./"` makes the built files use relative paths, so the build works from any folder.

   For GitHub Pages, also add an empty `patterns/web/public/.nojekyll` file. It tells Pages to serve your build as it is, instead of running it through Jekyll, which is slower and skips files whose names start with `_`. Use relative paths in `index.html` too (for example `href="./favicon.svg"`).

## 3. Install and run it

```bash
pnpm install   # registers the new app with the workspace
pnpm dev       # starts the patterns app and the Squiz preview separately
```

To work on just one app, use a filter:

```bash
pnpm --filter ./patterns/web dev
pnpm --filter ./patterns/web add some-library
```

## 4. Build it

```bash
pnpm build                                      # build everything
pnpm build --filter=./patterns/web  # build one patterns app and the packages it uses
```

The output goes to `patterns/web/dist/`, which Git ignores. Turborepo caches builds, so running the same build again without changes finishes almost instantly.

## 5. Add a test (optional)

Add a `test` script to `patterns/web/package.json`:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "test": "node --test"
}
```

Then add files ending in `.test.js`, and `pnpm test` runs them too. `node --test` suits plain JavaScript; logic that's worth testing is often easiest to move into a package, like [`packages/utils/src/index.test.js`](../packages/utils/src/index.test.js). See [Tests](tests.md).

## 6. Use shared packages

To use code from `packages/`, add it to the app's `package.json` with `workspace:*`, run `pnpm install`, then import it. The demo does this with `@matrix-cms/utils`:

```json
"dependencies": {
  "@matrix-cms/utils": "workspace:*"
}
```

```vue
<script setup>
import { formatDate } from "@matrix-cms/utils";

const today = formatDate(new Date());
</script>

<template>
  <p>Today is {{ today }}</p>
</template>
```

See [Creating a package](packages.md) to make your own.

## 7. Deploy it

To publish the build output, copy a workflow from [Workflow examples](workflow-examples.md). The branch and repository examples build `patterns/vue-chart` by default; set `app-dir` under `with:` to build a different workspace package.

## How the demo is deployed

[`.github/workflows/build-and-deploy-demo.yml`](../.github/workflows/build-and-deploy-demo.yml) runs when a push to `development` changes `patterns/vue-chart/`, the demo workflow itself, or the reusable [`build-and-publish.yml`](../.github/workflows/build-and-publish.yml) workflow. It:

1. builds `patterns/vue-chart`
2. publishes `patterns/vue-chart/dist` to the `demo` branch.

GitHub Pages serves that branch. To set this up once, go to **Settings → Pages**, choose **Deploy from a branch**, then pick the `demo` branch and the `/ (root)` folder.

The workflow only runs in `qld-gov-au/matrix-cms`, so it does nothing in forks.

## The demo app in your fork

Your fork starts with the example in `patterns/vue-chart/`. Keep it as a reference or add your own app under `patterns/`.

The [update steps](updating.md) keep your `patterns/` folder as it is, so Matrix CMS updates won't bring the demo back or change your copy. `packages/utils` is shared tooling, so it stays and keeps getting updates.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
