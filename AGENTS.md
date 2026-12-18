# AGENTS.md

Guidance for AI coding agents working in this repository. Humans should start with [README.md](README.md).

Matrix CMS is a **prototype** pnpm + Turborepo monorepo for building front-end components that deploy to **Squiz DXP Component Service** and embed in **Squiz Matrix** sites, plus standalone Vite apps. It is a fork-able starter maintained by the Queensland Government (Smart Service QLD).

## Operating principles

1. **Test first.** Write or update a failing test that describes the behaviour, watch it fail, make the smallest change that passes, then refactor with the test green. A change without a test that would have caught its absence is incomplete.
2. **Verify, don't assume.** Run the commands below and read their output before claiming success. Report what you ran and what happened, including failures you didn't fix.
3. **Small, surgical changes.** Touch only what the task needs. Don't reformat, rename or "tidy" unrelated code. Match the style of the file you're editing.
4. **Follow the existing mechanism.** This repo relies on conventions (auto-discovery, contract tests, docs-nav markers). Extend them; never work around them with manual registration or hardcoded lists.
5. **Security by default.** All CMS content is untrusted. Escape it, validate enums against allowlists, and never commit secrets.
6. **Docs are part of the change.** If behaviour, commands or structure change, update the relevant README or `docs/` page in the same change.
7. **Ask when it matters.** If a requirement is ambiguous or a change would affect deployment, tenants or the public API, stop and ask rather than guess.

## Environment

- Node.js **24.22.1+** (required by the Squiz CLI) with Corepack enabled.
- Package manager: **pnpm only** (`packageManager: pnpm@10.5.2`). Never run `npm install` or `yarn`; don't edit the stray root `package-lock.json`.
- Run `pnpm install` after adding a workspace package or changing any `package.json`, and commit the updated `pnpm-lock.yaml`.

## Commands

Run from the repository root.

| Command | Purpose |
| --- | --- |
| `pnpm test` | All tests (Node's built-in runner via Turbo). **The primary gate.** |
| `pnpm build` | Build everything (`dist/` is git-ignored). |
| `pnpm dev` | Squiz preview (http://localhost:3300) + Vite patterns app (http://localhost:5173). Long-running. |
| `pnpm scaffold --tier <core\|extended> --name <kebab-name>` | Create a DXP component from the template, non-interactively. |
| `pnpm docs:nav` / `pnpm docs:nav --check` | Sync or check the nav links in `docs/*.md`. |
| `pnpm lint` | **Currently broken**: `eslint` is not installed or configured. Don't rely on it and don't "fix" it unless asked. |

Narrow the scope while iterating, then run the full `pnpm test` before finishing:

```bash
pnpm --filter ./component-service test        # component library + its components
pnpm --filter @matrix-cms/utils test           # one package
cd component-service && node --import ./scripts/hbs-register.js --test dxp/lib/core/accordion/main.test.js   # one file
pnpm build --filter=./patterns/vue-chart       # one app and the packages it uses
```

## Repository map

| Path | What it is | Package name |
| --- | --- | --- |
| `component-service/` | Squiz DXP component library, build scripts and local preview | `@matrix-cms/component-library` |
| `component-service/dxp/lib/{core,extended}/<name>/` | One DXP component per folder | — |
| `component-service/scripts/` | `build`, `preview`, `library` (discovery), `scaffold`, `template/` | — |
| `component-service/src/generated/` | Written by every build. Git-ignored; **never edit by hand** | — |
| `packages/utils/` | Shared helpers: `xssSafeContent`, `sanitizeHtml`, `onDomReady`, `formatDate` | `@matrix-cms/utils` |
| `packages/highcharts/` | Highcharts wrapper and token-driven theme | `@matrix-cms/highcharts` |
| `packages/design-tokens/` | Figma token exports (`tokens/{Light,Dark}.tokens.json`) | `@matrix-cms/design-tokens` |
| `packages/pattern-styles/` | Shared SCSS variables and mixins | `@matrix-cms/pattern-styles` |
| `patterns/*` | Independent Vite apps, e.g. `patterns/vue-chart` | `@matrix-cms/demo` |
| `tests/` | Monorepo integrity and docs tests, shared helpers | `@matrix-cms/tests` |
| `docs/` | One topic per page, indexed from `README.md` | — |
| `.github/workflows/` | Live CI; `examples/` holds templates that don't run until copied | — |

All packages are ESM (`"type": "module"`), plain JavaScript and private. Workspace dependencies use `workspace:*`.

## Test-driven workflow

Tests use `node:test` and `node:assert/strict`, with no extra framework. Files end in `.test.js` and sit next to the code they test. There is no DOM: test DOM-facing code with small stubs (see the template's `querySelector` stub) or move the logic into a pure function.

**Red → green → refactor, for every change:**

1. Find the nearest existing test file, or create one next to the code.
2. Add a focused failing case for the new behaviour or the bug. Run it and confirm it fails **for the right reason**.
3. Implement the minimum to pass.
4. Refactor with the tests green.
5. Run `pnpm test` (and `pnpm build` if you touched build scripts, manifests, SCSS or package exports).

**What to test:** the behaviour you introduce or fix, its edge cases (empty, `null`/`undefined`, invalid enum values) and escaping of untrusted input. **What not to test:** constants, re-exports, trivial getters or framework behaviour. Don't duplicate the same cases across packages.

**Existing safety nets. Keep them passing and never weaken them to make a change pass:**

- `component-service/scripts/components.test.js` checks every discovered component's contract: manifest `name` matches the folder, `mainFunction` renders `example.data.json`, `main.js` exports the PascalCase class, and the component has its own `main.test.js`.
- `component-service/scripts/{library,scaffold}.test.js` test discovery, build output and scaffolding against throwaway fixtures.
- `tests/src/matrix-cms.test.js` checks the monorepo: root scripts, `turbo.json` tasks, workspace globs, unique package names, `workspace:` targets, lockfile and `.gitignore`.
- `tests/src/docs-nav.test.js` checks that every docs page has nav markers and is linked from `README.md`.

If a safety-net test fails, fix the code, not the test, unless the task is to change that contract.

## Working on DXP components

**Create** with `pnpm scaffold --tier <tier> --name <kebab-name>`. Don't copy an existing component. Names must be unique across `core` and `extended`. **Never register a component manually**: the build discovers any folder with a `manifest.json`.

Each component folder contains:

- `manifest.json`: DXP schema (fields, functions, static files, previews, environment). `name` must equal the folder name.
- `main.js`: the **hybrid export pattern**:
  - `export default { async main(input, info) { return html } }` is what Squiz DXP calls. It must be pure and work in Node (no `window`/`document` at module top level).
  - `export class PascalName { ... }` is the browser class for Matrix CMS apps. Auto-initialise through `onDomReady` from `@matrix-cms/utils`, which no-ops outside the browser.
- `main.test.js`, `example.data.json`, `preview.html`, `css/<name>.scss`, `README.md`, and optionally `js/frontend.js`.

**Rendering rules (security):**

- Pass every plain-text CMS value through `xssSafeContent` before it goes into HTML.
- Render `FormattedText` (rich text) with `sanitizeHtml`, never raw.
- Validate enum-like inputs against an allowlist and fall back to a default (see `pick()` in `dxp/lib/extended/data-visualisations/main.js`).
- Every component test should include a case proving hostile input such as `<script>` is neutralised.

**Versioning:** bump `version` in `manifest.json` whenever you change a component that may already be published. Squiz rejects changed code under an existing version.

**Shared code** belongs in `packages/` (usually `@matrix-cms/utils`), not copied between components. The build bundles workspace imports into each component's DXP output.

## Working on packages and apps

- New package: follow [docs/packages.md](docs/packages.md). Give it a unique `name`, `"private": true`, `exports`, a `"test": "node --test"` script, a `README.md` and a test file, then run `pnpm install`.
- New app: follow [docs/apps.md](docs/apps.md) under `patterns/<name>`.
- **Highcharts:** import Highcharts and its modules from `highcharts/es-modules/...` paths. The UMD add-ons need `window._Highcharts` and crash under Node tests.
- **Chart colours** come from the design tokens through `packages/highcharts/src/theme.js`. Change colours by re-exporting the Figma tokens, never by hardcoding hex values.
- Styles: use `@matrix-cms/pattern-styles` variables and mixins rather than new magic numbers.

## Documentation changes

- A new docs page goes in `docs/<topic>.md` and starts with `# Title`. Then run `pnpm docs:nav`, add the page to the Documentation list in `README.md`, and run `pnpm test`.
- Never hand-edit content between `<!-- DOCS_NAV_* -->` markers.
- Keep relative links working. Don't add planning or notes files to the repo.

## Boundaries

**Always**
- Run `pnpm test` before declaring work done, and `pnpm build` when build inputs changed.
- Keep `pnpm-lock.yaml` in sync with any `package.json` change.
- Keep secrets in `.env` (git-ignored) or GitHub Actions environments. Document new variables in `.env.example`.

**Ask first**
- Adding or upgrading dependencies, or changing `turbo.json`, `pnpm-workspace.yaml` or the root `package.json` scripts.
- Editing live workflows in `.github/workflows/` or enabling an example workflow.
- Changing a component's manifest schema in a way that breaks existing content (renaming or removing fields).
- Anything involving `dxp-next cmp deploy` or other actions against a real DXP tenant.

**Never**
- Commit `.env`, tokens or tenant credentials, or print them in logs.
- Deploy to Squiz DXP or push to `demo`/`main` unless explicitly told to.
- Edit `src/generated/`, `dist/`, or `node_modules/`.
- Delete, skip or loosen tests (or add `.only`/`skip`) to get a green run.
- Use `npm`/`yarn`, or add a test framework when `node:test` will do.

## Definition of done

- [ ] A test covering the change exists and failed before the fix.
- [ ] `pnpm test` passes. `pnpm build` passes if build inputs changed.
- [ ] Untrusted content is escaped or sanitised, and enums are validated.
- [ ] Manifest `version` is bumped for changed, possibly published components.
- [ ] Related README or `docs/` pages are updated, and `pnpm docs:nav --check` is clean.
- [ ] No unrelated changes, no secrets, and no generated files committed.
- [ ] Your summary states what you changed, what you ran, and anything left unresolved.

## References

- [Component library](component-service/README.md) · [Tests](docs/tests.md) · [Packages](docs/packages.md) · [Apps](docs/apps.md) · [Highcharts](docs/highcharts.md)
- [Local component deployment](docs/local-component-deployment.md) · [Workflow examples](docs/workflow-examples.md) · [Keeping forks up to date](docs/updating.md)
- [Squiz DXP Component Service docs](https://docs.squiz.net/component-service/)
