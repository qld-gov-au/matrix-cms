<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Workflow examples

[`.github/workflows/examples/`](../.github/workflows/examples/) contains workflows to copy into `.github/workflows/` (files in `examples/` never run).

All examples call [`build-and-publish.yml`](../.github/workflows/build-and-publish.yml), which defines checkout, pnpm setup, Node.js LTS, the Turbo build, and the deployment steps. When copying an example into another repository, also copy the reusable workflow into `.github/workflows/`.

Edit the example's `with:` block to configure what it builds and where it publishes. `app-dir` defaults to `patterns/vue-chart`; `dist-dir` defaults to `<app-dir>/dist`.

| Example | Publishes to | Setup |
| --- | --- | --- |
| [`dist-to-branch.yml`](../.github/workflows/examples/dist-to-branch.yml) | A branch in the same repository | Defaults to `target-branch: dist`. |
| [`dist-to-repo.yml`](../.github/workflows/examples/dist-to-repo.yml) | A branch in another repository | Set `target-repo` and `target-branch`, and add a `DIST_REPO_TOKEN` secret (instructions in the file). |
| [`dist-to-component-service.yml`](../.github/workflows/examples/dist-to-component-service.yml) | Squiz DXP Component Service | Set `app-dir` and configure the `component-service` GitHub Actions environment (instructions below). |

Each run of those two workflows commits the new build output on top of the previous one, so you keep a history and can roll back. Nothing is committed if the output hasn't changed.

For a working example, see [`build-and-deploy-demo.yml`](../.github/workflows/build-and-deploy-demo.yml), which publishes `patterns/vue-chart` to GitHub Pages (see [Creating an app](apps.md#how-the-demo-is-deployed)).

## Deploy a component to Squiz DXP

For an interactive login and deployment from your terminal, see [local component deployment](local-component-deployment.md).

The Component Service example is manually triggered and deploys a DXP component using the Squiz DXP CLI. It builds `component-service` and points at `component-service/dist/components/data-visualisations`. Set `dist-dir` to the specific component's build folder, which must contain its `manifest.json`. The Vue chart demo is a Vite website, not a Component Service component.

Before using the workflow:

1. Confirm your component is supported by the DXP CLI version pinned in the workflow. That CLI release requires Node.js `24.22.1` or later and supports edge components for Component Service deployment. Like the other workflow examples, this workflow selects the latest LTS Node.js release using `lts/*`.
2. In **Settings → Environments**, create an environment named `component-service`. Add the deployment-capable DXP API key as the `SQUIZ_DXP_API_TOKEN` secret. Add `SQUIZ_DXP_TENANT_ID` and `DXP_BASE_URL` as environment variables. `DXP_BASE_URL` should be the base URL for the intended DXP instance.
3. Configure the environment's deployment branch restrictions and required reviewers to protect the credential. The workflow is manually triggered, so do not authorize untrusted branches to use this environment.
4. Copy the example into `.github/workflows/`, set `app-dir` and any `dist-dir` override, and run it using **Actions → Deploy component to Squiz DXP → Run workflow**.

The workflow builds the selected app, checks that the configured component directory exists and contains a manifest, runs the CLI deployment in dry-run mode, then deploys it with the Git commit SHA as the version tag. Deployment failures fail the workflow. Confirm the API key's required permissions with your DXP administrator; do not use an interactive `dxp-next auth login` step in CI.

See Squiz's [CLI installation guide](https://docs.squiz.net/component-service/latest/tutorials/create-a-component/install-the-dxp-cli.html) and [component deployment guide](https://docs.squiz.net/component-service/latest/tutorials/create-a-component/deploy-the-component-to-the-squiz-dxp.html) for component and DXP setup details.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
