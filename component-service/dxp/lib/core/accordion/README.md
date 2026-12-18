# Accordion

Run `pnpm --filter ./component-service dev` from the repository root and select **Accordion** in the [Squiz dev UI](http://localhost:3300). The default preview uses [example data](./example.data.json) with one open panel and one closed panel.

This is an edge component, so it declares no static files. On a deployed site the page template provides QGDS. Only the [preview wrapper](./preview.html) loads the pinned QGDS stylesheet, Bootstrap and the QGDS script, standing in for that template locally. The hosted QGDS script handles expand and collapse, **Open all**, **Close all** and hash links, so the component ships no browser script of its own.

The markup comes from the QGDS [`accordion.hbs`](https://github.com/qld-gov-au/qgds-bootstrap5/blob/main/src/components/bs5/accordion/accordion.hbs) template in the pinned `@qld-gov-au/qgds-bootstrap5` package (see [QGDS Handlebars templates](../../../../README.md#qgds-handlebars-templates)). The accordion's [`toTemplateData`](./main.js) maps the manifest fields, checks `headingTag` against its allowed values and uses `qgdsRichText` for each panel's content. The [shared QGDS adapter](../../../../src/scripts/qgds-template.js) renders that data for both Squiz and Matrix CMS.

**Inline editing gap:** the QGDS template doesn't output `data-sq-field` yet, so Squiz inline editing of item titles and content doesn't work. `main.js` already passes each item's field paths as `sqFieldTitle` and `sqFieldContent`. Once QGDS adds optional hooks for them, bump the QGDS version and this component's `version`.

In a Matrix CMS app, import `Accordion` from the built library and call `new Accordion(element, data)` to render into a container. Load the same assets and mount before `DOMContentLoaded` if you need the QGDS script to bind its accordion controls.
