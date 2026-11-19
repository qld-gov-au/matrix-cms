# code-warehouse

Bare-bones pnpm + Turborepo monorepo scaffold.

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- Corepack enabled

## First-time setup

```bash
# Use nvm to set Node
nvm install --lts
nvm use --lts

# Enable corepack
corepack enable
corepack prepare pnpm@10.5.2 --activate # Activate pnpm (recommended: match project version)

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