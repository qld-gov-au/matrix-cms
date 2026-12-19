<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Workflow examples

[`.github/workflows/examples/`](../.github/workflows/examples/) contains inactive templates. GitHub Actions does not run files in `examples/`.

The Git publishing examples call [`build-and-publish.yml`](../.github/workflows/build-and-publish.yml), which builds the selected workspace app and publishes its output to Git. When copying a Git publishing example into another repository, also copy the reusable workflow into `.github/workflows/`.

Edit the example's `with:` block to configure what it builds and where it publishes. `app-dir` defaults to `patterns/digitaldashboard`; `dist-dir` defaults to `<app-dir>/dist`.

| Example | Publishes to | Setup |
| --- | --- | --- |
| [`dist-to-branch.yml`](../.github/workflows/examples/dist-to-branch.yml) | A branch in the same repository | Defaults to `target-branch: dist`. |
| [`dist-to-repo.yml`](../.github/workflows/examples/dist-to-repo.yml) | A branch in another repository | Set `target-repo` and `target-branch`, and add a `DIST_REPO_TOKEN` secret (instructions in the file). |
| [`dist-to-component-service.yml`](../.github/workflows/examples/dist-to-component-service.yml) | Squiz DXP Component Service | Standalone reference only. Do not enable it in this repository. |

Each run of those two workflows commits the new build output on top of the previous one, so you keep a history and can roll back. Nothing is committed if the output hasn't changed.

The [dashboard deployment workflow](../.github/workflows/build-and-deploy-digitaldashboard.yml) is separate from these examples: it publishes channel-specific dashboard embeds to one branch. See the [dashboard README](../patterns/digitaldashboard/README.md#deployment).

## Deploy a component to Squiz DXP

Component Service is not deployed from GitHub Actions in this repository. Use [local component deployment](local-component-deployment.md) to sign in and deploy from your terminal.

The inactive example preserves the build, manifest check, CLI dry run and publish steps for repositories where CI deployment to Squiz DXP is supported. It does not call the Git publishing workflow. Its header documents the environment and build paths needed in those repositories.

See Squiz's [CLI installation guide](https://docs.squiz.net/component-service/latest/tutorials/create-a-component/install-the-dxp-cli.html) and [component deployment guide](https://docs.squiz.net/component-service/latest/tutorials/create-a-component/deploy-the-component-to-the-squiz-dxp.html) for component and DXP setup details.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
