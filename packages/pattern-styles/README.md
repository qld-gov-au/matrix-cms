# Pattern Styles

Shared SCSS design system and utilities for Matrix CMS components.

## Overview

A centralized package containing:
- **Design tokens** (colors, spacing, typography, breakpoints)
- **SCSS variables** for consistent styling
- **Utility mixins** for responsive design, flexbox, shadows, etc.

## Installation

As part of the pnpm workspace, it's automatically available to other packages:

```bash
# In a component or app package.json
"@matrix-cms/pattern-styles": "workspace:*"
```

## Usage

### Import the Full Design System

```scss
@import '@matrix-cms/pattern-styles';
```

### Import Only Variables

```scss
@import '@matrix-cms/pattern-styles/variables';
```

### Import Only Mixins

```scss
@import '@matrix-cms/pattern-styles/mixins';
```

## Available Design Tokens

### Colors

```scss
$primary-color: #0066cc;
$secondary-color: #666;
$text-color: #333;
$bg-color: #fff;
$border-color: #ddd;
$error-color: #cc0000;
$success-color: #00cc00;
```

### Typography

```scss
$font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$font-size-base: 1rem;
$font-size-sm: 0.875rem;
$font-size-lg: 1.25rem;
$line-height-base: 1.6;
```

### Spacing Scale

```scss
$spacing-xs: 0.25rem;   // 4px
$spacing-sm: 0.5rem;    // 8px
$spacing-md: 1rem;      // 16px
$spacing-lg: 1.5rem;    // 24px
$spacing-xl: 2rem;      // 32px
```

### Breakpoints

```scss
$breakpoint-sm: 576px;
$breakpoint-md: 768px;
$breakpoint-lg: 992px;
$breakpoint-xl: 1200px;
```

### Border Radius

```scss
$border-radius-sm: 4px;
$border-radius-md: 8px;
$border-radius-lg: 12px;
```

### Shadows

```scss
$shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
$shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
$shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.15);
```

## Available Mixins

### Responsive Breakpoints

```scss
// Mobile-first responsive design
@include respond-to('md') {
  // Styles for medium screens and up
  width: 50%;
}

@include respond-to('lg') {
  // Styles for large screens and up
  width: 33%;
}
```

### Flexbox Utilities

```scss
// Quick flexbox centering
@include flex-center;
```

### Shadow Effects

```scss
// Apply predefined shadows
@include shadow('sm');  // Small shadow
@include shadow('md');  // Medium shadow (default)
@include shadow('lg');  // Large shadow
```

### Text Utilities

```scss
// Truncate text with ellipsis
@include truncate;

// Clearfix for floated elements
@include clearfix;
```

## Example Usage in Components

```scss
@import '@matrix-cms/pattern-styles';

.card {
  padding: $spacing-md;
  background-color: $bg-color;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  @include shadow('md');

  &:hover {
    @include shadow('lg');
  }

  @include respond-to('md') {
    padding: $spacing-lg;
  }
}
```

## Maintaining the Design System

When updating design tokens:

1. Update the relevant variable in `scss/_variables.scss`
2. The change automatically applies to all components using this package
3. No need to rebuild individual components (pnpm workspace handles it)

## Philosophy

- **Single source of truth** for design decisions
- **Consistency** across all components
- **Maintainability** - changes propagate automatically
- **Flexibility** - variables can be overridden at component level if needed
- **Performance** - minimal compiled CSS

---

**Version**: 0.1.0  
**Status**: Active  
**License**: Same as Matrix CMS
