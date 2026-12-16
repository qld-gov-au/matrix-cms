# Accordion Test

Run `pnpm --filter ./component-service dev` from the repository root and select **Accordion Test** in the [Squiz dev UI](http://localhost:3300). The default preview uses [example data](./example.data.json) with one open panel and one closed panel.

This is an edge component, so it declares no static files. On a deployed site the page template provides QGDS. Only the [preview wrapper](./preview.html) loads the pinned QGDS stylesheet, Bootstrap and the QGDS script, standing in for that template locally. The hosted QGDS script already handles **Open all**, **Close all** and hash links, so the copied [frontend script](./js/frontend.js) isn't loaded.

In a Matrix CMS app, import `AccordionTest` from the built library and call `new AccordionTest(element, data)` to render into a container. Load the same assets and mount before `DOMContentLoaded` if you need the QGDS script to bind its accordion controls.
