<!-- DOCS_NAV_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_END -->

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

The workflow file `.github/workflows/build-and-deploy-demo.yml` automatically runs when you:

- Push changes to `development` that affect:
  - `patterns/vue-chart/`
  - `.github/workflows/build-and-deploy-demo.yml`
  - `.github/workflows/build-and-publish.yml`

Once the workflow file is also on the default branch, you can manually trigger it:

1. Go to **Actions** tab on GitHub
2. Click **Build and deploy demo** workflow on the left
3. Click **Run workflow**, select `development`, then click **Run workflow**

### Step 3: Verify Deployment

After the workflow completes:

1. GitHub Pages automatically publishes the `demo` branch
2. Your app will be available at: `https://OWNER.github.io/REPO/`

For example, if your username is `mitch` and repo is `matrix-cms`:
- URL: `https://mitch.github.io/matrix-cms/`

You can find this URL in:
- Repository Settings → Pages
- Shows the live URL after first successful deployment

## How It Works

The workflow (`.github/workflows/build-and-deploy-demo.yml`):

1. **Triggered on**: Push to `development` with changes to the demo or its workflows
2. **Builds**: Runs `pnpm exec turbo run build --filter=./patterns/vue-chart`
3. **Creates demo branch**: If it doesn't exist
4. **Publishes**: Pushes build output (`patterns/vue-chart/dist`) to `demo` branch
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

1. Push a change to the demo or its workflows on `development`
2. Go to the **Actions** tab to see the run
3. Wait for it to complete (2-3 minutes)
4. The workflow creates the `demo` branch if it doesn't exist
5. Go to Settings → Pages to see your live URL

## Troubleshooting

### Workflow doesn't run automatically
- Check that you pushed to `development`
- Verify the push changed `patterns/vue-chart/` or one of the two workflow files listed above
- If the workflow is on the default branch, you can also trigger it manually from the **Actions** tab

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

- `https://mitch.github.io/matrix-cms/` ✓ Works
- `https://mitch.github.io/matrix-cms/index.html` ✓ Works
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
- Branch: development
- Files changed:
  - patterns/vue-chart/**
  - .github/workflows/build-and-deploy-demo.yml
  - .github/workflows/build-and-publish.yml
```

So whenever you update the demo app, it auto-deploys.

## Local Testing

Before pushing to GitHub, test the build locally:

```bash
# Build the app
pnpm --filter @matrix-cms/demo build

# Preview the production build
pnpm --filter @matrix-cms/demo preview
```

This shows you exactly what GitHub Pages will serve.

## Next Steps

1. Enable GitHub Pages (Step 1 above)
2. Push a matching change to `development` or manually trigger the workflow
3. Wait for deployment (1-3 minutes)
4. Check the live URL at `https://OWNER.github.io/REPO/`

Your chart and all features will be live and interactive!

## Documentation

- Main docs: `docs/apps.md` - Full app deployment guide
- Workflow examples: `docs/workflow-examples.md` - Other deployment options
- Vite docs: https://vite.dev/guide/static-deploy.html#github-pages

<!-- DOCS_NAV_FOOTER_START -->

[<- Back to Docs Index](../README.md)

<!-- DOCS_NAV_FOOTER_END -->
