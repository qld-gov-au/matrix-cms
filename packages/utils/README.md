# @project-kit/utils

An example shared package with small helpers any app or package in this repository can use. See [Creating a package](../../docs/packages.md) for how it was made.

## Usage

Add it to your app's `package.json`, then run `pnpm install`:

```json
"dependencies": {
  "@project-kit/utils": "workspace:*"
}
```

```js
import { formatDate } from "@project-kit/utils";

formatDate(new Date(2026, 0, 31)); // "31 January 2026"
```

## Functions

| Function | Description |
| --- | --- |
| `formatDate(date)` | Formats a `Date` as a long Australian date, e.g. `31 January 2026`. |

## Tests

```bash
pnpm --filter @project-kit/utils test
```
