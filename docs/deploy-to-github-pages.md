# Deploying Demo App to GitHub Pages

Your demo app is already configured for GitHub Pages deployment. Here's what you need to do to get it live.

## Prerequisites

- Your repository is on GitHub
- You have access to repository Settings

## Setup Steps

### Step 1: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** (top right)
3. In the left sidebar, click **Pages**
4. Under "Build and deployment":
   - Choose **Deploy from a branch**
   - Select branch: `demo`
   - Select folder: `/ (root)`
   - Click **Save**

### Step 2: Trigger the Deployment

The workflow file `.github/workflows/demo-build-deploy.yml` automatically runs when you:

- Push changes to `main` branch that affect:
  - `apps/demo/`
  - `packages/`
  - `pnpm-lock.yaml`
  - `.github/workflows/demo-build-deploy.yml`

Alternatively, you can manually trigger it:

1. Go to **Actions** tab on GitHub
2. Click **Demo build and deploy** workflow on the left
3. Click **Run workflow** → **Run workflow**

### Step 3: Verify Deployment

After the workflow completes:

1. GitHub Pages automatically publishes the `demo` branch
2. Your app will be available at: `https://OWNER.github.io/REPO/`

For example, if your username is `mitch` and repo is `project-kit`:
- URL: `https://mitch.github.io/project-kit/`

You can find this URL in:
- Repository Settings → Pages
- Shows the live URL after first successful deployment

## How It Works

The workflow (`.github/workflows/demo-build-deploy.yml`):

1. **Triggered on**: Push to `main` with changes to relevant files
2. **Builds**: Runs `pnpm build --filter=./apps/demo`
3. **Creates demo branch**: If it doesn't exist
4. **Publishes**: Pushes build output (`apps/demo/dist`) to `demo` branch
5. **GitHub Pages**: Automatically serves the `demo` branch

## Configuration Already in Place

Your app is pre-configured for GitHub Pages:

**vite.config.js:**
```javascript
export default defineConfig({
  plugins: [vue()],
  base: "./",  // Relative paths for sub-folder deployment
});
```

**public/.nojekyll:**
- Empty file that tells GitHub Pages to serve files as-is
- Prevents Jekyll processing (faster, allows underscore filenames)

**index.html:**
- Uses relative paths: `href="./favicon.svg"`
- Works from any folder on GitHub Pages

## First Deployment

If this is your first time deploying:

1. Make sure you've pushed code to `main` branch
2. Go to **Actions** tab
3. The workflow may not have run yet
4. Manually trigger it: **Demo build and deploy** → **Run workflow**
5. Wait for it to complete (2-3 minutes)
6. The `demo` branch will be created automatically
7. Go to Settings → Pages to see your live URL

## Troubleshooting

### Workflow doesn't run automatically
- Check that the branch is `main` (not `master`)
- Verify you pushed changes to relevant files
- Or manually trigger from Actions tab

### Pages still shows "No deployments yet"
- Workflow must complete successfully first
- Check Actions tab for any errors
- May take a few seconds after workflow completes

### App doesn't load correctly
- Check browser console for errors
- Verify `base: "./"` is in `vite.config.js`
- Ensure `.nojekyll` file exists in `public/`

### Assets not loading (404 errors)
- Usually a `base` configuration issue
- Vite should automatically handle relative paths with `base: "./"`
- If custom CSS/JS not loading, check that paths are relative

## URL Structure

With `base: "./"`, your app works from any path:

- `https://mitch.github.io/project-kit/` ✓ Works
- `https://mitch.github.io/project-kit/index.html` ✓ Works
- Sub-pages load correctly with relative paths

## Custom Domain (Optional)

To use a custom domain instead of `github.io`:

1. Settings → Pages
2. Under "Custom domain", enter your domain
3. Add DNS records as directed by GitHub
4. GitHub will update CNAME file automatically

## Branch Protection (Optional)

To prevent accidental overwrites:

1. Settings → Branches
2. Add rule for `demo` branch
3. Enable "Require pull request reviews"

## Automatic Updates

The workflow automatically runs when:

```
- Branch: main
- Files changed:
  - apps/demo/**
  - packages/**
  - pnpm-lock.yaml
  - .github/workflows/demo-build-deploy.yml
```

So whenever you update the demo app, it auto-deploys.

## Local Testing

Before pushing to GitHub, test the build locally:

```bash
# Build the app
pnpm --filter @project-kit/demo build

# Preview the production build
pnpm --filter @project-kit/demo preview
```

This shows you exactly what GitHub Pages will serve.

## Next Steps

1. Enable GitHub Pages (Step 1 above)
2. Push code to `main` or manually trigger workflow
3. Wait for deployment (1-3 minutes)
4. Check the live URL at `https://OWNER.github.io/REPO/`

Your chart and all features will be live and interactive!

## Documentation

- Main docs: `docs/apps.md` - Full app deployment guide
- Workflow examples: `docs/workflow-examples.md` - Other deployment options
- Vite docs: https://vite.dev/guide/static-deploy.html#github-pages
