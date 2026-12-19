<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Serving the dashboard embed with GitHub Pages

The [Digital Projects Dashboard](../patterns/digitaldashboard/README.md) publishes a single JavaScript module, not a standalone site.

## Publishing

The [dashboard deployment workflow](../.github/workflows/build-and-deploy-digitaldashboard.yml) publishes each channel's JavaScript module to `demo`. See the [dashboard README](../patterns/digitaldashboard/README.md#deployment) for the source branches, filenames and embed markup.

To serve the assets via GitHub Pages, configure **Settings → Pages → Deploy from a branch**, then select `demo` and `/ (root)`. Append the channel filename to the URL shown in Pages settings. The root URL does not serve a dashboard page.

## Local development

```bash
pnpm --filter @matrix-cms/digitaldashboard dev   # local HTML shell
pnpm --filter @matrix-cms/digitaldashboard build # production JS only
```

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
