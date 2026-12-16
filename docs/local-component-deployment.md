<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Deploy DXP components from your terminal

Use the Squiz CLI to publish built components to a DXP tenant, then add them to the component set your Matrix site uses. This guide uses an interactive login, not [GitHub Actions](workflow-examples.md#deploy-a-component-to-squiz-dxp).

## 1. Log in and build

In the repository root `.env` (not the preview `.env` in `component-service`), set `SQUIZ_DXP_TENANT_ID` to your tenant ID. If you sign in through a custom console, also set `DXP_BASE_URL` to its actual base URL. Otherwise, leave it unset to use `https://dxp.squiz.cloud`. Keep `.env` out of Git.

From the repository root, after [installing dependencies](../README.md#setup):

```bash
pnpm --filter ./component-service run deploy
```

Despite its name, this command only logs in. Finish signing in and wait for `Tenant saved to session`. If the CLI reports `ENOTFOUND`, check `DXP_BASE_URL` first. If it spins without opening a browser on Linux, test the browser handoff with `xdg-open https://dxp.squiz.cloud`. On headless SSH, use a terminal with a working browser handoff or the GitHub Actions workflow.

Before rebuilding, bump the source manifest's `version` for any changed component whose current version is already published. Squiz does not let you redeploy changed code under the same version.

```bash
pnpm --filter ./component-service build
```

The build produces one deployable folder per component in `component-service/dist/components/`, including components from both `dxp/lib/core` and `dxp/lib/extended`. Deploy the built folders, not the `dxp/lib` source tree or the whole `dist` directory.

## 2. Validate and publish

The CLI uses the console and tenant saved at login unless your shell exports overrides such as `DXP_BASE_URL` or `SQUIZ_DXP_TENANT_ID`. Confirm the target tenant before publishing.

### One component

Dry-run Accordion Test from the repository root:

```bash
pnpm --filter ./component-service exec dxp-next cmp deploy ./dist/components/accordion-test --dry-run
```

If that succeeds, publish it:

```bash
pnpm --filter ./component-service exec dxp-next cmp deploy ./dist/components/accordion-test
```

### The whole library

Dry-run each built component. The loop stops at the first failure and does not upload anything:

```bash
(
  cd component-service || exit 1
  for manifest in dist/components/*/manifest.json; do
    if [ ! -f "$manifest" ]; then
      printf '%s\n' 'No built components found. Run the build first.' >&2
      exit 1
    fi
    component=${manifest%/manifest.json}
    printf '\nValidating %s\n' "$component"
    pnpm exec dxp-next cmp deploy "$component" --dry-run || exit 1
  done
)
```

Only after all dry runs pass, rerun the loop without `--dry-run` to publish. Uploads are separate: if one fails, any earlier uploads stay published.

If a dry run reports `Static files are not supported in edge` followed by `Failed to load component for deployment`, that bundle did not pass validation. For example, [Data Visualisations](../component-service/dxp/lib/extended/data-visualisations/manifest.json) declares static files in its edge manifest. Resolve the validation failure before publishing that component; you can still deploy a different component that passes on its own.

## 3. Add the published components to your Matrix component set

There is **no component set ID** to put in `.env`, the manifest, or `cmp deploy`. The CLI publishes to the tenant, not to a set.

1. In the Squiz DXP console for the same tenant, open **Component Service → Component sets**.
2. Open the **existing set** your Matrix site uses. Add the newly published components and confirm they appear in the set. See [Managing component sets](https://docs.squiz.net/component-service/latest/tutorials/create-a-component/managing-component-sets.html).
3. If the site already uses that set, no reconfiguration is needed. Otherwise, [add the set ID to the Matrix site](https://docs.squiz.net/component-service/latest/tutorials/create-a-component/add-a-component-set-to-content-management.html). Open the Matrix editor and check that the components are available.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
