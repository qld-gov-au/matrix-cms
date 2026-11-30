<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Documentation

`README.md` is the front page and the docs index. Longer guides live in `docs/`, one topic per page.

## Adding a page

1. Create `docs/my-topic.md`, starting with a `# Title` line.
2. Run `pnpm docs:nav`. This adds **Back to Docs Index** links to the top and bottom of every docs page.
3. Add a link to the page in the Documentation list in `README.md`.
4. Run `pnpm test`. It fails if a page is missing its links or isn't linked from `README.md`, and says what to fix.

## How the navigation links work

[`docs/utils/sync-docs-nav.mjs`](utils/sync-docs-nav.mjs) (run with `pnpm docs:nav`) puts the links between marker comments such as ``. It only changes the text between those markers, so rerunning it is always safe. Don't edit those parts by hand.

`pnpm docs:nav --check` lists pages that need updating without changing them.

## Which pages are whose

The pages that ship with Project Kit (Getting started, Keeping your project up to date, Documentation, Tests and Workflow examples) are updated with Project Kit. In your project, put project-specific docs in your own pages so updates don't conflict with them.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
