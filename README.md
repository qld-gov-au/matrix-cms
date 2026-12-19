# Matrix CMS projects 

> [!WARNING]
> This is a prototype and is not production ready at this time.
> Please contact the Smart Service QLD web team if you are interested in reusing this feature.

A starting point for new node projects: a simplified pnpm workspace with Vite and Turborepo, standard tests and workflow examples. Fork it, then build your project in `component-service/` or `patterns/`. Ideal for developing and embedding modular front-end interfaces into content management systems (CMS), such as [Squiz Matrix](https://matrix.squiz.net/manuals/git).

**New here?** Start with [Getting started](docs/getting-started.md). When you fork, this README becomes your project's README: edit it to describe your project.

## Prerequisites

- Node.js 24.22.1 or later (required by the Squiz CLI for component development)
- Corepack enabled

## Setup

```bash
# Use nvm to set Node
nvm install --lts
nvm use --lts

# Install dependencies
pnpm install
```

## Common commands

```bash
pnpm dev       # start the Squiz components preview and the separate Vite patterns app
pnpm build     # build everything
pnpm lint      # lint everything
pnpm test      # run all tests
pnpm scaffold  # create a Squiz component
pnpm docs:nav  # add navigation links to docs pages
```

For just one workspace:

```bash
pnpm --filter ./component-service dev    # Squiz UI at http://localhost:3300
pnpm --filter ./patterns/digitaldashboard dev # Vite at http://localhost:5173 by default
```

## Structure

- `component-service/` — the [Squiz component library](component-service/README.md) and its local preview
- `patterns/*` — independent apps such as the [Digital Projects Dashboard](patterns/digitaldashboard/README.md)
- `packages/*` — shared packages (Matrix CMS has an example, `packages/utils`; see [Creating a package](docs/packages.md))
- `docs/` — documentation pages
- `tests/` — standard tests and shared test helpers
- `.github/workflows/examples/` — workflows to copy and adapt

## Documentation

- [Getting started](docs/getting-started.md) — fork or template Matrix CMS, make the README your own
- [Keeping your project up to date](docs/updating.md) — pull in Matrix CMS updates while keeping your README and apps
- [Documentation](docs/documentation.md) — adding docs pages
- [Component Library](component-service/README.md) — previewing and building DXP components
- [Local component deployment](docs/local-component-deployment.md) — publish from your terminal and add components to a Matrix component set
- [Creating an app](docs/apps.md) — develop the Vite patterns app and deploy it
- [Creating a package](docs/packages.md) — share code between apps
- [Tests](docs/tests.md) — running tests, the standard checks and shared helpers
- [Workflow examples](docs/workflow-examples.md) — publishing build output to a branch or another repository
- [Serving the dashboard embed with GitHub Pages](docs/deploy-to-github-pages.md) — hosting the JavaScript asset
- [Highcharts](docs/highcharts.md) — the `@matrix-cms/highcharts` chart wrapper
