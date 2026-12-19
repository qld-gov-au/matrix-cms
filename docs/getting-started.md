<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Getting started

Matrix CMS is a starting point for new projects. It provides shared tooling, such as a pnpm workspace, Vite, Turborepo, tests and workflow examples, so each project doesn't have to set this up from scratch.

You don't write your application in Matrix CMS itself. You **fork** it, build your project in the fork, and pull in Matrix CMS improvements when you want them.

```text
matrix-cms         (shared tooling, a GitHub template)
   │  fork, then pull in updates
   ▼
your fork           (your app code + your README)
   │  fork it again, or "Use this template"
   ▼
your own projects
```

## What belongs where

| Where | What goes there |
| --- | --- |
| **Matrix CMS** | Shared setup used by every project: workspace and build configuration, CI workflows, `tests/`, `docs/` pages about the tooling, and `packages/*` that are useful everywhere. |
| **Your project** | Your applications and components: everything in `component-service/` and `patterns/`, your `README.md`, your own `docs/` pages, and any project-specific configuration. |

Matrix CMS includes the [Digital Projects Dashboard](../patterns/digitaldashboard/) example app and a [Squiz component library](../component-service/). The [update steps](updating.md) show how to keep your project code when you pull in shared tooling changes.

After `pnpm install`, run `pnpm dev` at the root to start the independent tasks. The [Squiz preview](../component-service/README.md#running-the-dev-server) defaults to port 3300 and the [Digital Projects Dashboard](../patterns/digitaldashboard/README.md) runs its own Vite server, normally on port 5173. Use `pnpm --filter ./component-service dev` or `pnpm --filter ./patterns/digitaldashboard dev` to start only one.

## 1. Create your project

### Fork (recommended)

A fork stays linked to Matrix CMS, so you can [pull in updates](updating.md) later.

1. Open [qld-gov-au/matrix-cms](https://github.com/qld-gov-au/matrix-cms) and click **Fork**.
2. Choose an owner and a repository name (for example `my-cms-project`), then click **Create fork**.
3. Clone your new repository:

   ```bash
   git clone https://github.com/OWNER/YOUR-PROJECT.git
   cd YOUR-PROJECT
   ```

> **Note:** a fork of a public repository is public, and an organisation's settings may stop you forking into it. If you need a private repository, use a template instead.

### Template (no automatic updates)

Click **Use this template → Create a new repository** on Matrix CMS. This copies the files without any link back, so Git can't merge Matrix CMS updates later. You'll need to copy improvements across by hand.

Use a template only if you don't need future Matrix CMS updates, or you need a private repository.

## 2. Make the README your own

`README.md` is your project's front page, and your project owns it. Edit it directly:

1. Change the title and the opening paragraph to describe your project.
2. Add project-specific setup, configuration and deployment steps, or put them in your own `docs/` pages and link them from the Documentation list (see [Documentation](documentation.md)).
3. Keep the links to the Matrix CMS pages in the Documentation list.

Then commit and push, and build your application in `patterns/` or your components in `component-service/`.

## 3. Recommended GitHub settings

In your repository's **Settings**:

- Under **Rules** (or **Branches**), require a pull request before merging into `main`, so every change, including Matrix CMS updates, is reviewed.
- Under **General → Pull Requests**, keep **Allow merge commits** turned on. [Updates](updating.md) must be merged with a merge commit.
- Under **General**, tick **Template repository** if others will create projects from yours with **Use this template**. Leave it unticked otherwise. Matrix CMS itself stays a template, so you can always template it directly.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
