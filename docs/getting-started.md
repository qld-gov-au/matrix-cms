<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Getting started

Project Kit is a starting point for new projects. It provides shared tooling, such as a pnpm workspace, Vite, Turborepo, tests and workflow examples, so each project doesn't have to set this up from scratch.

You don't write your application in Project Kit itself. You **fork** it, build your project in the fork, and pull in Project Kit improvements when you want them. [Matrix CMS](https://github.com/qld-gov-au/matrix-cms) is an example.

```text
project-kit         (shared tooling, a GitHub template)
   │  fork, then pull in updates
   ▼
your fork           (e.g. matrix-cms: your app code + your README)
   │  fork it again, or "Use this template"
   ▼
your own projects
```

## What belongs where

| Where | What goes there |
| --- | --- |
| **Project Kit** | Shared setup used by every project: workspace and build configuration, CI workflows, `tests/`, `docs/` pages about the tooling, and `packages/*` that are useful everywhere. |
| **Your project** | Your application: everything in `apps/`, your `README.md`, your own `docs/` pages, and any project-specific configuration. |

Project Kit's only app is an example, `apps/demo`, which you can keep or delete (see [Creating an app](apps.md#the-demo-app-in-your-fork)). The [update steps](updating.md) keep your `apps/` as it is, so updates never touch your application code.

## 1. Create your project

### Fork (recommended)

A fork stays linked to Project Kit, so you can [pull in updates](updating.md) later.

1. Open [qld-gov-au/project-kit](https://github.com/qld-gov-au/project-kit) and click **Fork**.
2. Choose the owner (for example `qld-gov-au`) and a repository name (for example `matrix-cms`), then click **Create fork**.
3. Clone your new repository:

   ```bash
   git clone https://github.com/OWNER/YOUR-PROJECT.git
   cd YOUR-PROJECT
   ```

> **Note:** a fork of a public repository is public, and an organisation's settings may stop you forking into it. If you need a private repository, use a template instead.

### Template (no automatic updates)

Click **Use this template → Create a new repository** on Project Kit. This copies the files without any link back, so Git can't merge Project Kit updates later. You'll need to copy improvements across by hand.

Use a template only if you don't need future Project Kit updates, or you need a private repository.

## 2. Make the README your own

`README.md` is your project's front page, and your project owns it. Edit it directly:

1. Change the title and the opening paragraph to describe your project.
2. Add project-specific setup, configuration and deployment steps, or put them in your own `docs/` pages and link them from the Documentation list (see [Documentation](documentation.md)).
3. Keep the links to the Project Kit pages in the Documentation list.

Then commit and push, and build your application in `apps/` (see [Creating an app](apps.md)).

## 3. Recommended GitHub settings

In your repository's **Settings**:

- Under **Rules** (or **Branches**), require a pull request before merging into `main`, so every change, including Project Kit updates, is reviewed.
- Under **General → Pull Requests**, keep **Allow merge commits** turned on. [Updates](updating.md) must be merged with a merge commit.
- Under **General**, tick **Template repository** if others will create projects from yours with **Use this template**. Leave it unticked otherwise. Project Kit itself stays a template, so you can always template it directly.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
