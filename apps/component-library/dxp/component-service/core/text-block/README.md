# Text Block Component

A simple, flexible component for displaying text content with customizable alignment.

## Features

- Display plain or formatted text content
- Configurable text alignment (left, center, right)
- Lightweight and extensible
- Fully accessible

## Example Usage

```json
{
  "content": "Welcome to Matrix CMS",
  "alignment": "center"
}
```

## Attributes

- **content** (string, required): The text content to display
- **alignment** (select): Text alignment - 'left', 'center', or 'right'

## Styling

The component uses the `.text-block` class and alignment modifiers:
- `.text-block--left`
- `.text-block--center`
- `.text-block--right`

You can override styles in your theme.
