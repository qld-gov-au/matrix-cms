# Digital Projects Dashboard

A standalone Vue/Vite recreation of the main content of the [Digital Projects Dashboard UAT landing page](https://www.qld.gov.au/digitalprojectsdashboard-uat). It does not include the Queensland Government site chrome or recreate the linked pages. Links go to their original UAT destinations, which may require sign-in.

The page uses the [QGDS Bootstrap 5 v2.4.0](https://github.com/qld-gov-au/qgds-bootstrap5/tree/v2.4.0) banner, button, card and table patterns with no dashboard-specific CSS. The production module includes [`@matrix-cms/highcharts`](../../packages/highcharts); the counts and status links are also available in a QGDS table.

The app bundles the UAT landing page's aggregate snapshot: 98 on track, 21 closely monitored and 7 requiring action (126 total). It does not call the staging API or require credentials to display these counts.

## Commands

Run these from the repository root:

```bash
pnpm --filter @matrix-cms/digitaldashboard dev      # run it locally
pnpm --filter @matrix-cms/digitaldashboard build    # emit dist/digitaldashboard.js
pnpm --filter @matrix-cms/digitaldashboard test     # test chart data and the asset-only build
```

## Files

- `src/App.vue` — the page
- `src/projects.js` — project snapshot and status chart options
- `src/main.js` — starts the Vue app
- `index.html` and `public/favicon.svg` — local development only
- `vite.config.js` — produces one self-contained ES module

## Deployment

[`build-and-deploy-digitaldashboard.yml`](../../.github/workflows/build-and-deploy-digitaldashboard.yml) runs in the upstream repository only on pushes that change `patterns/digitaldashboard/**` on one of these branches:

| Source branch | Published file |
| --- | --- |
| `development` | `digitaldashboard.dev.min.js` |
| `uat` | `digitaldashboard.uat.min.js` |
| `main` | `digitaldashboard.prod.min.js` |

All three files are published to the root of the `demo` branch. The workflow queues publishes to avoid competing writes. Each run builds the same local `dist/digitaldashboard.js`, publishes it under its channel's filename, and leaves the other channel bundles in place. The first run removes old standalone demo assets. Workflow-only changes do not trigger deployment, and there is no manual trigger. No HTML, CSS, favicon or separate chart chunk is published.

On a host page that already loads compatible QGDS Bootstrap CSS, add one mount point and load the module from your asset host:

```html
<div id="app"></div>
<script type="module" src="/path/to/digitaldashboard.prod.min.js"></script>
```
