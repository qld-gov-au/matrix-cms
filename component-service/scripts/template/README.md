# __Component Name__ Component

A simple, flexible component for displaying text content.

## Features

- Display plain or formatted text content
- Lightweight and extensible
- Fully accessible

## Example Usage

```json
{
  "content": "Welcome to Matrix CMS"
}
```

## Attributes

- **content** (formatted text, optional): The text content to display

## Squiz preview

Run `pnpm --filter ./component-service dev` from the repository root and open
`http://localhost:3300`. The default preview uses `example.data.json` and
inserts the render into `preview.html`.

For local fixtures, set `IS_LOCAL=true` in `component-service/.env`. The manifest
declares it as optional; DXP renderers can opt in by checking
`info?.env?.IS_LOCAL === 'true'` in the second argument to `main`.

## Styling

The component uses the `.__component-name__` class.

You can override styles in your theme.
