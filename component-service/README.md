# Component Library

A DXP Component Service library for Matrix CMS. This app contains reusable components, layouts, and utilities built with vanilla JavaScript and SCSS.

## Project Structure

```
component-service/
├── dxp/
│   └── lib/
│       ├── core/              # Core components
│       │   └── [component-name]/
│       │       ├── manifest.json      # DXP schema and field definitions
│       │       ├── main.js            # DXP default export + Matrix CMS class
│       │       ├── js/frontend.js     # Optional browser enhancements
│       │       ├── css/[component-name].scss
│       │       ├── main.test.js       # The component's own tests
│       │       ├── preview.html
│       │       ├── example.data.json
│       │       └── README.md
│       └── extended/          # Extended components, e.g. maps, search-filter
├── src/
│   ├── scripts/main.js        # Library entry: registers and exports every discovered component
│   ├── styles/main.scss       # Library styles (imports @matrix-cms/pattern-styles)
│   └── generated/             # Component imports written by each build (git-ignored)
├── dist/                      # Build output
├── scripts/
│   ├── build.js               # Production build
│   ├── preview.js             # Build watcher and Squiz CLI launcher
│   ├── library.js             # Component discovery and build
│   ├── scaffold.js            # Component generator (pnpm scaffold)
│   └── template/              # Template every new component is created from
├── package.json
└── README.md
```

## Development

### Installation

The component library is part of the Matrix CMS monorepo and uses pnpm:

```bash
pnpm install
```

### Running the Dev Server

From the repository root:

```bash
pnpm --filter ./component-service dev
```

Open [Squiz dev UI](http://localhost:3300) to edit fields and preview components. [Squiz's edge renderer](http://localhost:5555) also lists direct preview links and serves the manifest schema. No DXP login is needed. The CLI watches the built output while the package rebuilds on `src/scripts`, `src/styles` or `dxp` changes. Use this preview on a trusted local network only.

Root `pnpm dev` runs this task alongside independent [patterns apps](../patterns/README.md). Neither the Squiz preview nor the Vue chart demo starts or depends on the other, and Turbo keeps the other task running if one fails.

Copy [`.env.example`](.env.example) to `component-service/.env` for optional preview settings. If the default UI port is taken, change `DXP_UI_PORT` there or run `DXP_UI_PORT=3400 pnpm dev` from the root. Squiz also uses the next port for live reload, and the renderer stays on `5555`. Variables intended for component code must be declared in that component's `environment` manifest array and are available through the runtime's `info.env`. They do not configure patterns apps. Restart component dev after changing `.env`.

### Deploying to Squiz DXP

See [local component deployment](../docs/local-component-deployment.md) for logging in, publishing from your terminal, and adding components to a Matrix component set. For deployments using a GitHub Actions environment and API token, see the [deployment workflow](../docs/workflow-examples.md#deploy-a-component-to-squiz-dxp).

### Building for Production

```bash
pnpm build
```

Outputs:
- `dist/main.css` - Compiled and minified styles
- `dist/main.js` - Bundled and minified scripts with every component class
- `dist/components/[name]/` - One folder per DXP component, containing its manifest, bundled function entries, preview fixtures and declared static files

## Creating a New Component

Run the scaffold from the repository root:

```bash
pnpm scaffold
```

It asks:

1. **Is it a component (Squiz component service)?** Only components can be scaffolded at the moment.
2. **Is it core or extended?** Chooses `dxp/lib/core/` or `dxp/lib/extended/`.
3. **What is the name?** A kebab-case name, e.g. `hero-banner`, which becomes the folder name.

To skip the prompts:

```bash
pnpm scaffold --tier extended --name hero-banner
```

The scaffold copies [`scripts/template/`](scripts/template) and fills in the name: `__component-name__` → `hero-banner`, `__ComponentName__` → `HeroBanner`, `__Component Name__` → `Hero Banner` (including `css/hero-banner.scss` and the manifest's `name`, `namespace` and `displayName`). It doesn't depend on any existing component.

Nothing needs registering: every build finds each component folder with a `manifest.json` and writes `src/generated/`, which `src/scripts/main.js` and `src/styles/main.scss` import. Deleting a component folder removes it from the next build. Each component's `main.js` must export a class named after the folder in PascalCase (e.g. `HeroBanner`).

Names must be unique across `core` and `extended`, because each component builds to `dist/components/[name]/`. An existing empty or `.gitkeep`-only placeholder folder is replaced.

Then:

1. Update the fields in `manifest.json` and the markup in `main.js`.
2. Update the styles, `preview.html`, `example.data.json` and `README.md`.
3. Run `pnpm build`.

### Testing

Each component keeps its own tests in `main.test.js` inside its folder; the scaffold creates one that renders `example.data.json`, checks content is escaped and exercises the class. `pnpm test` runs every component's tests along with:

- `scripts/components.test.js` — discovers every component (nothing is listed by name) and checks the contract: the manifest `name` matches the folder, `mainFunction` exists and renders `example.data.json`, `main.js` exports the PascalCase class, and the component has its own tests.
- `scripts/scaffold.test.js` and `scripts/library.test.js` — the scaffold and build, including the deployable preview files, run against throwaway fixture libraries.
- `scripts/hbs.test.js` — the Handlebars precompile plugin used for QGDS templates.

The `test` script preloads `scripts/hbs-register.js` so tests can import `.hbs` files. To run one file by hand, use `node --import ./scripts/hbs-register.js --test <file>`.

### QGDS Handlebars templates

A component can render the markup from a QGDS template instead of keeping its own copy. The template comes from the pinned `@qld-gov-au/qgds-bootstrap5` devDependency. See [accordion](dxp/lib/core/accordion/main.js) for an example:

```javascript
import template from '@qld-gov-au/qgds-bootstrap5/src/components/bs5/accordion/accordion.hbs';
import { createQgdsRenderer, qgdsRichText } from '../../../../src/scripts/qgds-template.js';

const render = createQgdsRenderer(template, toTemplateData);
```

The [shared adapter](src/scripts/qgds-template.js) registers the QGDS helpers and returns a renderer that both Squiz's `main` and the Matrix CMS class can call. Keep `toTemplateData` in the component: it maps manifest fields to the template's names, applies defaults, checks enum values against their allowed values and returns `null` when the component should render nothing.

[`scripts/hbs.js`](scripts/hbs.js) maps `@qld-gov-au/qgds-bootstrap5/src/...` to the installed package and precompiles `.hbs` at build time so the DXP bundle needs only the Handlebars runtime, not the compiler or `new Function`. Handlebars escapes `{{ }}` output, so don't run `xssSafeContent` on those values as well. Pass rich text through `qgdsRichText` in your mapper to sanitise it before marking it safe for the template. Never pass unsanitised CMS input to raw output such as `{{{ }}}`. Changing the pinned QGDS version can change the markup, so bump the `version` in each affected component's manifest.

### Shared helpers

Put helpers that aren't specific to one component in [`@matrix-cms/utils`](../packages/utils) and import them:

```javascript
import { onDomReady, xssSafeContent } from '@matrix-cms/utils';
```

The build bundles these imports into each component's DXP output, so deployed components don't need workspace packages. Always pass CMS content through `xssSafeContent`, and check enum values against their allowed values, before putting them in HTML. The exception is rich text from `FormattedText` fields, which is already HTML: render it with `sanitizeHtml` instead.

## Available Styling Resources

The component library uses `@matrix-cms/pattern-styles` package for shared design tokens and utilities.

### Variables

Access variables from pattern-styles:
- `$primary-color`, `$secondary-color`, `$text-color`, etc.
- `$spacing-xs` through `$spacing-xl`
- `$breakpoint-sm`, `$breakpoint-md`, `$breakpoint-lg`, `$breakpoint-xl`

For the complete list, see [Pattern Styles documentation](../packages/pattern-styles/README.md)

### Mixins (`src/styles/_mixins.scss`)

- `@include respond-to('md')` - Responsive breakpoints
- `@include flex-center` - Flex centering utility
- `@include shadow('md')` - Drop shadows
- `@include truncate` - Truncate text with ellipsis
- `@include clearfix` - Clearfix utility

## Building Components

During build:
1. Components are discovered and `src/generated/` is written
2. SCSS from `src/styles/main.scss` (including every component's styles) is compiled to `dist/main.css`
3. `src/scripts/main.js` is bundled with esbuild to `dist/main.js`
4. Every component in `dxp/lib/core` and `dxp/lib/extended` with a `manifest.json` is built to `dist/components/[name]/`: each function entry is bundled, and the build copies files referenced by `previews` and `output.staticFiles`. At the component root, `library.css` and `library.js` refer to the generated shared bundles rather than source files.
5. In `preview.html`, Squiz fills `[component://output]` with the actual render and `[component://static-header]` / `[component://static-footer]` with the assets declared by the function.

## Component Registry

The `ComponentRegistry` utility helps manage component instantiation:

```javascript
import { ComponentRegistry } from './src/scripts/main.js';

// Get a component class
const HeroBannerClass = ComponentRegistry.get('hero-banner');

// Instantiate a component
const instance = ComponentRegistry.instantiate(domElement, 'hero-banner');
```

## Tips

- **Keep components small and focused**: Each component should do one thing well
- **Use variables and mixins**: Maintain consistency across components
- **Document your components**: Include README files with usage examples
- **Test interactivity**: Use the dev server to verify behavior
- **Follow naming conventions**: Use kebab-case for component names

## Troubleshooting

### Dev server won't start
- Check that ports 3300, 3301 and 5555 are available (or configure a different UI port and leave its next port free).
- Ensure Node.js 24.22.1 or later is installed.
- Try deleting `node_modules` and running `pnpm install` again

### Styles not updating
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Check SCSS compilation errors in console
- Verify file paths are correct

### Build errors
- Check for SCSS syntax errors
- Verify manifest.json is valid JSON
- Ensure all referenced files exist

## Next Steps

- [ ] Add more example components (card, hero, etc.)
- [ ] Create layout templates
- [ ] Set up automated testing
- [ ] Add accessibility testing
- [ ] Create component showcase/storybook

## References

- [DXP Component Service Documentation](https://docs.squiz.net/component-service/)
- [Component Manifest Guide](https://docs.squiz.net/component-service/latest/tutorials/build-a-basic-component/edit-manifest-file.html)
