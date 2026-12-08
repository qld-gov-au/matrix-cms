# @matrix-cms/utils

An example shared package with small helpers any app or package in this repository can use. See [Creating a package](../../docs/packages.md) for how it was made.

## Usage

Add it to your app's `package.json`, then run `pnpm install`:

```json
"dependencies": {
  "@matrix-cms/utils": "workspace:*"
}
```

```js
import { formatDate, onDomReady, xssSafeContent } from "@matrix-cms/utils";

formatDate(new Date(2026, 0, 31)); // "31 January 2026"
xssSafeContent('<a title="x">'); // "&lt;a title=&quot;x&quot;&gt;"
onDomReady(() => console.log("DOM ready"));
```

## Functions

| Function | Description |
| --- | --- |
| `formatDate(date)` | Formats a `Date` as a long Australian date, e.g. `31 January 2026`. |
| `xssSafeContent(content)` | Escapes `&`, `<`, `>`, `"` and `'` so text is safe to insert into HTML content or quoted attributes. Returns `""` for `null` or `undefined`. |
| `onDomReady(callback)` | Runs `callback` once the DOM is ready. Does nothing outside a browser. |

## Tests

```bash
pnpm --filter @matrix-cms/utils test
```
