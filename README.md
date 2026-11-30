# Matrix CMS repository template

Bare-bones pnpm/vite + Turborepo monorepo scaffold intended for new repositories and projects.

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- Corepack enableds

## First-time setup

```bash
# Use nvm to set Node
nvm install --lts
nvm use --lts

pnpm -v # Verify

# Install project dependencies
pnpm install
```

## Quick start

```bash
pnpm dev
```

## Common commands

```bash
pnpm dev
pnpm build
pnpm lint
```

## Structure

- `apps/*`
- `packages/*`