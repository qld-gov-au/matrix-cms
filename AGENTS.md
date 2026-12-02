# Component Architecture Guide

## Overview

Matrix-CMS supports **hybrid components** that deploy to both **Squiz DXP** and **matrix-cms apps** from a single codebase.

---

## Component Structure

```
dxp/component-service/core/[component-name]/
├── manifest.json              # DXP schema & field definitions
├── main.js                    # Hybrid exports (DXP + Matrix-CMS)
├── js/frontend.js            # Optional: browser enhancements
├── css/[component-name].scss # Component styles
├── example.data.json         # Sample data for testing
├── preview.html              # Dev server preview
└── README.md                 # Component documentation
```

---

## Hybrid Export Pattern

Each component exports both formats in `main.js`:

### Default Export - Squiz DXP
```javascript
export default {
  async main({ content = '', alignment = 'left' }) {
    return `
      <div class="text-block text-block--${alignment}">
        <p>${sanitizeContent(content)}</p>
      </div>
    `;
  }
};
```

**Called by**: Squiz DXP platform  
**Input**: Field values from manifest.json  
**Output**: HTML markup  

### Named Export - Matrix-CMS
```javascript
export class TextBlock {
  constructor(element, options = {}) {
    this.element = element;
    this.alignment = options.alignment || 'left';
    this.init();
  }

  setContent(content) { /* ... */ }
  setAlignment(alignment) { /* ... */ }
  destroy() { /* cleanup */ }
}
```

**Used by**: matrix-cms apps, demos, standalone projects  
**Input**: DOM element + options  
**Output**: Component instance with methods  

---

## manifest.json - DXP Format

Declares component to Squiz DXP with field definitions:

```json
{
  "$schema": "http://localhost:3000/schemas/v1.json",
  "name": "text-block",
  "namespace": "matrix-cms-text-block",
  "displayName": "Text Block",
  "description": "...",
  "version": "1.0.0",
  "type": "edge",
  "mainFunction": "main",
  "icon": {
    "id": "text_fields",
    "color": { "type": "enum", "value": "blue" }
  },
  "functions": [
    {
      "name": "main",
      "entry": "main.js",
      "input": {
        "type": "object",
        "properties": {
          "content": {
            "type": "FormattedText",
            "title": "Content",
            "translatable": true,
            "ui:metadata": { "inlineEditable": true }
          },
          "alignment": {
            "type": "enum",
            "enum": ["left", "center", "right"],
            "default": "left"
          }
        }
      }
    }
  ]
}
```

**Key fields**:
- `$schema` - Validates against DXP schema
- `namespace` - Unique identifier in DXP
- `mainFunction` - Which function DXP should call
- `functions[].input.properties` - CMS field definitions
- `type: "FormattedText"` - Rich text field
- `type: "enum"` - Dropdown/select field
- Other types: `SquizLink`, `SquizImage`, `string`, `number`, etc.

---

## Two Deployment Paths

### Path 1: Squiz DXP

```
1. Push component to Git
2. Configure GitBridge in DXP
3. DXP syncs and validates manifest.json
4. CMS UI renders field editors based on schema
5. Admin fills in content via CMS UI
6. DXP calls main() with field values
7. HTML renders on page
```

**No code changes needed** - DXP handles everything.

### Path 2: Matrix-CMS Apps

```javascript
// Import the class
import { TextBlock } from '@matrix-cms/component-library';

// Use in HTML
const element = document.querySelector('[data-component="text-block"]');

// Create instance
const component = new TextBlock(element, {
  alignment: 'center',
  content: 'Hello World'
});

// Update dynamically
component.setContent('Updated');
component.setAlignment('right');
```

**Direct control** - Use in any app context.

---

## Usage Examples

### In Vue App
```vue
<template>
  <div ref="container"></div>
</template>

<script>
import { TextBlock } from '@matrix-cms/component-library';

export default {
  mounted() {
    new TextBlock(this.$refs.container, {
      content: 'Vue Demo',
      alignment: 'center'
    });
  }
}
</script>
```

### In React App
```jsx
import { TextBlock } from '@matrix-cms/component-library';
import { useRef, useEffect } from 'react';

export function Demo() {
  const ref = useRef(null);

  useEffect(() => {
    new TextBlock(ref.current, {
      content: 'React Demo',
      alignment: 'left'
    });
  }, []);

  return <div ref={ref} />;
}
```

### Standalone (No Framework)
```html
<div data-component="text-block" data-alignment="center"></div>

<script type="module">
  import { TextBlock } from '@matrix-cms/component-library/dist/main.js';
  
  const el = document.querySelector('[data-component="text-block"]');
  new TextBlock(el, { content: 'Hello' });
</script>
```

---

## Creating New Components

1. **Create folder**
   ```bash
   mkdir -p dxp/component-service/core/[component-name]/{js,css}
   ```

2. **Add manifest.json** with DXP schema

3. **Add main.js** with both exports:
   ```javascript
   // DXP export
   export default { async main() { } }

   // Matrix-CMS export
   export class ComponentName { }
   ```

4. **Add styles** in `css/[name].scss`

5. **Add preview.html** for dev server

6. **Build & verify**
   ```bash
   cd apps/component-library
   pnpm build
   ```

---

## Field Types Reference

**DXP Field Types** (for manifest.json):

| Type | Purpose | Example |
|------|---------|---------|
| `FormattedText` | Rich text editor | Content, description |
| `SquizLink` | Link picker | CTA buttons, navigation |
| `SquizImage` | Image uploader | Hero images, thumbnails |
| `string` | Text input | Titles, labels |
| `number` | Numeric input | Counts, widths |
| `enum` | Dropdown/select | Alignment, theme |
| `boolean` | Checkbox | Toggle features |
| `array` | Repeating fields | List of items |

---

## Build Output

### For DXP Deployment
- `dist/components/[component]/manifest.json` - DXP reads this
- Full `dist/main.css` and `dist/main.js` - Everything bundled

### For Matrix-CMS
- Named exports in `dist/main.js`
- All CSS compiled and minified
- Ready to import and use

---

## Development

### Watch & Dev Server
```bash
npm run dev
# Dev server on http://localhost:4000
# File watchers active - changes rebuild automatically
```

### Production Build
```bash
pnpm build
# Outputs optimized dist/
# Zero warnings
```

---

## Best Practices

✅ **Always include both exports** - DXP default + Matrix-CMS named  
✅ **Use XSS-safe sanitization** for user content  
✅ **Keep components focused** - single responsibility  
✅ **Document field requirements** in README  
✅ **Test in both contexts** - DXP preview + matrix-cms app  
✅ **Use pattern-styles** for consistent design tokens  
✅ **Add example.data.json** for testing  
✅ **Version components properly** in manifest  

---

## Status

✅ Text-block component implemented and tested  
✅ Build system ready for new components  
✅ Dev server active with file watchers  
✅ Zero deprecation warnings  
✅ Ready for Squiz DXP and matrix-cms deployment  

**Next**: Create additional components using text-block as template.