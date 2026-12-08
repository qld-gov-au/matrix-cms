<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Creating an app

An app is something you run or deploy, such as a website. Apps live in `apps/`, one folder each. Turborepo finds every app automatically, so `pnpm dev`, `pnpm build` and `pnpm test` at the repository root include new apps with no extra setup.

Matrix CMS includes an example app, [`apps/demo`](../apps/demo), built with the steps below. It's a small [Vue](https://vuejs.org/) app that uses the shared [`@matrix-cms/utils`](../packages/utils) package, and it's published to GitHub Pages so you can see it working.

This guide creates an app called `web`. Replace `web` and `my-project` with your own names.

## 1. Create the app

From the repository root:

```bash
pnpm create vite@latest apps/web --template vue --no-interactive
```

This creates a [Vite](https://vite.dev/) app using Vue. For something else, change the template, for example `--template react`, or `--template vanilla` for plain JavaScript with no framework. Run it without `--template` and `--no-interactive` to pick one from a list.

Your page goes in `src/App.vue`. See [`apps/demo/src/App.vue`](../apps/demo/src/App.vue) for a short example.

## 2. Tidy it up

1. In `apps/web/package.json`, rename the app so the name is unique in the repository:

   ```json
   "name": "@my-project/web",
   ```

2. Delete `apps/web/.gitignore` and `apps/web/.vscode/`. The repository root already has these.

3. Replace `apps/web/README.md` with a short description of your app: what it is, how to run it and how it's deployed. [`apps/demo/README.md`](../apps/demo/README.md) is an example.

4. Optional: if the app will be served from a sub-folder (like GitHub Pages at `https://OWNER.github.io/REPO/`), add `base: "./"` to `apps/web/vite.config.js`:

   ```js
   import vue from "@vitejs/plugin-vue";
   import { defineConfig } from "vite";

   export default defineConfig({
     plugins: [vue()],
     base: "./",
   });
   ```

   `base: "./"` makes the built files use relative paths, so the build works from any folder.

   For GitHub Pages, also add an empty `apps/web/public/.nojekyll` file. It tells Pages to serve your build as it is, instead of running it through Jekyll, which is slower and skips files whose names start with `_`. Use relative paths in `index.html` too (for example `href="./favicon.svg"`).

## 3. Install and run it

```bash
pnpm install   # registers the new app with the workspace
pnpm dev       # starts every app; open the URL it prints
```

To work on just one app, use a filter:

```bash
pnpm --filter @my-project/web dev
pnpm --filter @my-project/web add some-library   # add a dependency to this app only
```

## 4. Build it

```bash
pnpm build                                     # build everything
pnpm exec turbo run build --filter=./apps/web  # build one app (and the packages it uses)
```

The output goes to `apps/web/dist/`, which Git ignores. Turborepo caches builds, so running the same build again without changes finishes almost instantly.

## 5. Add a test (optional)

Add a `test` script to `apps/web/package.json`:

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

To publish the build output, copy a workflow from [Workflow examples](workflow-examples.md). The branch and repository examples build `apps/web` by default; set `app-dir` under `with:` to build a different app.

## How the demo is deployed

[`.github/workflows/build-and-deploy-demo.yml`](../.github/workflows/build-and-deploy-demo.yml) runs when a push to `development` changes `apps/demo/`, the demo workflow itself, or the reusable [`build-and-publish.yml`](../.github/workflows/build-and-publish.yml) workflow. It:

1. builds `apps/demo`
2. publishes `apps/demo/dist` to the `demo` branch.

GitHub Pages serves that branch. To set this up once, go to **Settings → Pages**, choose **Deploy from a branch**, then pick the `demo` branch and the `/ (root)` folder.

The workflow only runs in `qld-gov-au/matrix-cms`, so it does nothing in forks.

## The demo app in your fork

Your fork starts with a copy of `apps/demo`. Everything in `apps/` belongs to your project, so either:

- **delete it** once you have your own app (`rm -rf apps/demo`, then `pnpm install`), or
- **keep it** as a reference.

The [update steps](updating.md) keep your `apps/` folder as it is, so Matrix CMS updates won't bring the demo back or change your copy. `packages/utils` is shared tooling, so it stays and keeps getting updates.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
