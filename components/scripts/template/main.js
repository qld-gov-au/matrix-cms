import { onDomReady, xssSafeContent } from '@matrix-cms/utils';

// DXP Export - called by Squiz DXP platform
export default {
  async main({ content = '' }) {
    return `
      <div class="__component-name__">
        <p>${xssSafeContent(content)}</p>
      </div>
    `;
  }
};

// Matrix-CMS Export - for internal app usage
export class __ComponentName__ {
  constructor(element, options = {}) {
    this.element = element;
    this.options = options;
    this.content = options.content || '';
    this.init();
  }

  init() {
    console.log('__ComponentName__ component initialized', { content: this.content });
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Setup component-specific event listeners
    // This is where interactive behavior would be added
  }

  destroy() {
    // Cleanup when component is removed
    console.log('__ComponentName__ component destroyed');
  }

  setContent(content) {
    this.content = content;
    if (this.element) {
      const p = this.element.querySelector('p');
      if (p) {
        p.textContent = content;
      }
    }
  }
}

// Auto-initialization for all __component-name__ components on page (browser only)
function init__ComponentName__s() {
  const elements = document.querySelectorAll('[data-component="__component-name__"]');
  elements.forEach(el => new __ComponentName__(el, {
    content: el.textContent
  }));
}

onDomReady(init__ComponentName__s);
