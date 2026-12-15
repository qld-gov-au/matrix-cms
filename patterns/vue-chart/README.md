# Matrix CMS demo

An example app built with [Vue](https://vuejs.org/), [Vite](https://vite.dev/) and Turborepo. It uses the shared [`@matrix-cms/utils`](../../packages/utils) package and runs independently of the Squiz component preview.

See [Creating an app](../../docs/apps.md) for how it was made.

## Commands

Run these from the repository root:

```bash
pnpm --filter @matrix-cms/demo dev      # run it locally
pnpm --filter @matrix-cms/demo build    # build to patterns/vue-chart/dist
pnpm --filter @matrix-cms/demo preview  # serve the build locally
```

## Files

- `src/App.vue` — the page
- `src/main.js` — starts the Vue app
- `index.html` — the page shell: title, description and favicon
- `public/` — files copied into the build as they are: `favicon.svg`, and `.nojekyll` so GitHub Pages serves the build without processing it
- `vite.config.js` — Vite settings (`base: "./"` so the build works on GitHub Pages)

## Deployment

When the demo or either of its workflow files changes on `development`, [`build-and-deploy-demo.yml`](../../.github/workflows/build-and-deploy-demo.yml) builds and publishes the demo to the `demo` branch for GitHub Pages. See [How the demo is deployed](../../docs/apps.md#how-the-demo-is-deployed).
