# Quick Start Guide - Component Library

## Location

```
matrix-cms/apps/component-library/
```

## Getting started

### 1. Navigate to the app
```bash
cd matrix-cms/apps/component-library
```

### 2. Install dependencies (from workspace root)
```bash
cd ../.. && pnpm install
```

### 3. Run development server
```bash
pnpm dev
```
Opens: http://localhost:4000

### 4. Build for production
```bash
pnpm build
```
Output: `dist/main.css`, `dist/main.js`, `dist/components/`

## Creating a new component

### Step 1: Create the component directory
```bash
mkdir -p dxp/component-service/button/{js,css}
```

### Step 2: Create manifest.json
```json
{
  "name": "button",
  "label": "Button",
  "description": "A clickable button",
  "attributes": {
    "attributes": [
      {
        "name": "label",
        "label": "Button Label",
        "type": "text",
        "required": true
      }
    ]
  },
  "scripts": ["js/frontend.js"],
  "styles": ["css/button.scss"]
}
```

### Step 3: Create main.js
```javascript
export class Button {
  constructor(element) {
    this.element = element;
    this.init();
  }

  init() {
    console.log('Button initialized');
  }
}
```

### Step 4: Create styles
```scss
// css/button.scss
.button {
  padding: $spacing-md $spacing-lg;
  background-color: $primary-color;
  color: white;
  border: none;
  border-radius: $border-radius-md;
  cursor: pointer;

  &:hover {
    @include shadow('lg');
  }
}
```

### Step 5: Import in src/styles/main.scss
```scss
@import '../../dxp/component-service/button/css/button.scss';
```

### Step 6: Export in src/scripts/main.js
```javascript
export { Button } from '../../dxp/component-service/button/main.js';
```

### Step 7: Save & watch auto-rebuild!
Run `pnpm dev` and changes rebuild automatically.

## 📚 Available Styling Resources

### Variables (src/styles/_variables.scss)
```scss
// Colors
$primary-color: #0066cc;
$secondary-color: #666;
$text-color: #333;

// Spacing
$spacing-sm: 0.5rem;
$spacing-md: 1rem;
$spacing-lg: 1.5rem;
$spacing-xl: 2rem;

// Breakpoints
$breakpoint-md: 768px;
$breakpoint-lg: 992px;
```

### Mixins (src/styles/_mixins.scss)
```scss
// Responsive breakpoints
@include respond-to('md') {
  // Mobile-first styles
}

// Flexbox centering
@include flex-center;

// Shadow effects
@include shadow('md');  // 'sm', 'md', 'lg'

// Text truncation
@include truncate;
```

## 🛠️ Commands

```bash
# Development (auto-rebuild, http://localhost:4000)
pnpm dev

# Production build
pnpm build

# Lint
pnpm lint

# Test
pnpm test
```

## 📦 Build Output

After running `pnpm build`, you get:

```
dist/
├── main.css              # All component styles (minified)
├── main.js               # All components + registry (minified)
└── components/
    └── text-block/
        └── manifest.json # Component metadata
```

## 🔗 Integration with Matrix CMS

The build output is ready to integrate with matrix-cms:
- Component manifests: `dist/components/*/manifest.json`
- Compiled styles: `dist/main.css`
- Component code: `dist/main.js` (ES modules)

## 💡 Tips

- **Keep components small**: One responsibility per component
- **Use variables & mixins**: Maintains consistency
- **Document components**: Add README files
- **Test interactively**: Use dev server to verify
- **Follow naming**: Use kebab-case for component names

## ❓ Troubleshooting

**Dev server won't start?**
- Ensure port 4000 is available
- Check Node.js v18+ is installed
- Try: `rm -rf node_modules && pnpm install`

**Styles not updating?**
- Clear browser cache (Ctrl+Shift+Delete)
- Check SCSS syntax
- Look for errors in console

**Build fails?**
- Verify manifest.json is valid JSON
- Check all file paths are correct
- Ensure SCSS has no syntax errors

## 🎓 Example: Text Block Component

The `text-block` component demonstrates:
- ✅ Manifest structure
- ✅ Component class (ES6)
- ✅ SCSS styling
- ✅ Browser initialization
- ✅ Responsive alignment options

Located in: `dxp/component-service/text-block/`

## 📖 Full Documentation

- **Component Library README**: `README.md`
- **Text Block Component**: `dxp/component-service/text-block/README.md`

---

**Happy Building!** 🎨

For questions or issues, check the README.md or the component examples.
