# Component Library

A DXP Component Service library for Matrix CMS. This app contains reusable components, layouts, and utilities built with vanilla JavaScript and SCSS.

## Project Structure

```
component-library/
├── dxp/
│   ├── component-service/     # Individual components
│   │   └── text-block/        # Example text block component
│   │       ├── manifest.json  # Component metadata and config
│   │       ├── main.js        # Component class definition
│   │       ├── js/
│   │       │   └── frontend.js
│   │       ├── css/
│   │       │   └── text-block.scss
│   │       ├── preview.html   # Preview template
│   │       └── example.data.json
│   └── layouts/               # Layout templates
├── src/
│   ├── scripts/
│   │   └── main.js            # Main entry point for scripts
│   └── styles/
│       └── main.scss          # Main stylesheet (imports @matrix-cms/pattern-styles)
├── dist/                      # Build output
├── scripts/
│   ├── build.js              # Production build script
│   └── dev.js                # Development server
├── package.json
└── README.md
```

## Development

### Installation

The component library is part of the Matrix CMS monorepo and uses pnpm:

```bash
pnpm install
```

### Running the Dev Server

```bash
pnpm dev
```

This starts:
- **Dev Server**: http://localhost:4000 with auto-reload on changes
- **File Watchers**: Automatically rebuilds on changes to `src/` and `dxp/` directories

### Building for Production

```bash
pnpm build
```

Outputs:
- `dist/main.css` - Compiled and minified styles
- `dist/main.js` - Bundled and minified scripts
- `dist/components/` - Component manifests

## Creating a New Component

Each component must have this structure:

```
dxp/component-service/my-component/
├── manifest.json         # Component metadata and configuration
├── main.js               # Component class and logic
├── preview.html          # Preview template
├── example.data.json     # Sample data for previews
├── js/
│   └── frontend.js       # Browser-side enhancements (optional)
├── css/
│   └── my-component.scss # Component-specific styles
└── README.md             # Component documentation
```

### Example: Creating a "Button" Component

1. Create the directory:
   ```bash
   mkdir -p dxp/component-service/button/{js,css}
   ```

2. Create `manifest.json`:
   ```json
   {
     "name": "button",
     "label": "Button",
     "description": "A clickable button component",
     "attributes": {
       "attributes": [
         {
           "name": "label",
           "label": "Button Label",
           "type": "text",
           "required": true
         },
         {
           "name": "variant",
           "label": "Style Variant",
           "type": "select",
           "options": [
             { "label": "Primary", "value": "primary" },
             { "label": "Secondary", "value": "secondary" }
           ],
           "default": "primary"
         }
       ]
     },
     "scripts": ["js/frontend.js"],
     "styles": ["css/button.scss"]
   }
   ```

3. Create `main.js`:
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

4. Create `css/button.scss`:
   ```scss
   .button {
     padding: $spacing-md $spacing-lg;
     border: none;
     border-radius: $border-radius-md;
     cursor: pointer;
     font-size: $font-size-base;
     transition: $transition-base;

     &.button--primary {
       background-color: $primary-color;
       color: white;
     }

     &.button--secondary {
       background-color: $secondary-color;
       color: white;
     }

     &:hover {
       @include shadow('lg');
     }
   }
   ```

5. Create `preview.html`:
   ```html
   <!DOCTYPE html>
   <html>
   <head>
     <link rel="stylesheet" href="../../src/styles/main.css">
   </head>
   <body>
     <button class="button button--primary" data-component="button">
       Click Me
     </button>
     <script src="../../src/scripts/main.js"></script>
     <script src="main.js"></script>
   </body>
   </html>
   ```

6. Create `example.data.json`:
   ```json
   {
     "label": "Click Me",
     "variant": "primary"
   }
   ```

## Available Styling Resources

The component library uses `@matrix-cms/pattern-styles` package for shared design tokens and utilities.

### Variables

Access variables from pattern-styles:
- `$primary-color`, `$secondary-color`, `$text-color`, etc.
- `$spacing-xs` through `$spacing-xl`
- `$breakpoint-sm`, `$breakpoint-md`, `$breakpoint-lg`, `$breakpoint-xl`

For the complete list, see [Pattern Styles documentation](../../packages/pattern-styles/README.md)

### Mixins (`src/styles/_mixins.scss`)

- `@include respond-to('md')` - Responsive breakpoints
- `@include flex-center` - Flex centering utility
- `@include shadow('md')` - Drop shadows
- `@include truncate` - Truncate text with ellipsis
- `@include clearfix` - Clearfix utility

## Building Components

During build:
1. SCSS files are compiled to CSS and minified
2. JavaScript files are bundled with esbuild
3. Component manifests are copied to `dist/components/`

The build system automatically includes:
- Scripts from `main.js` exports
- Styles from imported SCSS files
- Component manifests

## Component Registry

The `ComponentRegistry` utility helps manage component instantiation:

```javascript
import { ComponentRegistry } from './src/scripts/main.js';

// Get a component class
const TextBlockClass = ComponentRegistry.get('text-block');

// Instantiate a component
const instance = ComponentRegistry.instantiate(domElement, 'text-block');
```

## Tips

- **Keep components small and focused**: Each component should do one thing well
- **Use variables and mixins**: Maintain consistency across components
- **Document your components**: Include README files with usage examples
- **Test interactivity**: Use the dev server to verify behavior
- **Follow naming conventions**: Use kebab-case for component names

## Troubleshooting

### Dev server won't start
- Check port 4000 is available
- Ensure Node.js v18+ is installed
- Try deleting `node_modules` and running `pnpm install` again

### Styles not updating
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Check SCSS compilation errors in console
- Verify file paths are correct

### Build errors
- Check for SCSS syntax errors
- Verify manifest.json is valid JSON
- Ensure all referenced files exist

## Next Steps

- [ ] Add more example components (card, hero, etc.)
- [ ] Create layout templates
- [ ] Set up automated testing
- [ ] Add accessibility testing
- [ ] Create component showcase/storybook

## References

- [DXP Component Service Documentation](https://docs.squiz.net/component-service/)
- [Component Manifest Guide](https://docs.squiz.net/component-service/latest/tutorials/build-a-basic-component/edit-manifest-file.html)
