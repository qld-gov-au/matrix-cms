<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

# Keeping your project up to date

*This page is for forks.* Project Kit updates are not applied automatically; you choose when to take them, and they arrive as a pull request you review.

> **Why not GitHub's “Sync fork” button?** It copies Project Kit changes straight into `main`, including Project Kit's README, with no chance to keep your own files. The steps below do the same merge on a branch, so you can keep your files and review everything first.

## One-time setup

Tell Git where Project Kit is:

```bash
git remote add upstream https://github.com/qld-gov-au/project-kit.git
```

## Each time you want updates

```bash
# 1. Start a branch from your latest main
git fetch origin
git fetch upstream
git switch -c update/project-kit origin/main

# 2. Merge Project Kit, but stop before committing
git merge --no-ff --no-commit upstream/main

# 3. Keep your own README and apps/ (this also resolves any conflicts in them)
git restore --source=origin/main --staged --worktree -- README.md apps

# 4. Resolve any other conflicts, then stage them: git add <file>
#    Review exactly what you are taking from Project Kit:
git diff --cached

# 5. Check everything still works
pnpm install
pnpm lint
pnpm build
pnpm test

# 6. Commit and push the branch
git add pnpm-lock.yaml
git commit -m "Merge Project Kit updates"
git push -u origin update/project-kit
```

Then on GitHub, open a pull request from `update/project-kit` into `main`, review every file, and merge it with **Create a merge commit**.

What the steps are doing:

- Step 2 often prints `CONFLICT` for `README.md`. That's expected; step 3 fixes it.
- **`--no-commit`** pauses the merge. Without it, Git would commit straight away and take Project Kit's README.
- **`git restore … README.md apps`** puts back your versions of the files you own. Glance at Project Kit's README changes (`git diff origin/main upstream/main -- README.md`) in case there's something worth copying into yours.
- If `pnpm test` says a docs page isn't linked from `README.md`, Project Kit added a new page: add it to your Documentation list.
- **Create a merge commit** (not squash or rebase) records which Project Kit changes you've taken. Next time, Git only brings in newer changes.

## Templates

A project created from a template has no shared history with the repository it came from, so the merge above won't work. Look at that repository's commits (for example the [Project Kit commits](https://github.com/qld-gov-au/project-kit/commits/main)) and copy the changes you want across by hand, in a reviewed pull request. If you want easy updates, fork instead.

## Improving Project Kit

If you make an improvement that every project could use, such as tooling, configuration or CI, make it in Project Kit with a pull request, then pull it into your project using the steps above. Keep project-specific code out of Project Kit.

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
