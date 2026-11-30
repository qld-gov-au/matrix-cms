<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Workflow examples

[`.github/workflows/examples/`](../.github/workflows/examples/) contains workflows to copy into `.github/workflows/` (files in `examples/` never run). Both build one app and publish its build output:

| Example | Publishes to | Setup |
| --- | --- | --- |
| [`dist-to-branch.yml`](../.github/workflows/examples/dist-to-branch.yml) | A branch in the same repository (e.g. `dist`) | Set `APP_DIR`, `DIST_DIR` and `BRANCH`. |
| [`dist-to-repo.yml`](../.github/workflows/examples/dist-to-repo.yml) | A branch in another repository | Set `APP_DIR`, `DIST_DIR`, `TARGET_REPO` and `BRANCH`, and add a `DIST_REPO_TOKEN` secret (instructions in the file). |

Each run commits the new build output on top of the previous one, so you keep a history and can roll back. Nothing is committed if the output hasn't changed.

For a working example, see [`demo-build-deploy.yml`](../.github/workflows/demo-build-deploy.yml). It's `dist-to-branch.yml` set up to publish `apps/demo` to GitHub Pages (see [Creating an app](apps.md#how-the-demo-is-deployed)).

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
