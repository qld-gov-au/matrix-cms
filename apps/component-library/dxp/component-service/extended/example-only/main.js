import { onDomReady, xssSafeContent } from '@matrix-cms/utils';

// DXP Export - called by Squiz DXP platform
export default {
  async main({ content = '' }) {
    return `
      <div class="example-only">
        <p>${xssSafeContent(content)}</p>
      </div>
    `;
  }
};

// Matrix-CMS Export - for internal app usage
export class ExampleOnly {
  constructor(element, options = {}) {
    this.element = element;
    this.options = options;
    this.content = options.content || '';
    this.init();
  }

  init() {
    console.log('ExampleOnly component initialized', { content: this.content });
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Setup component-specific event listeners
    // This is where interactive behavior would be added
  }

  destroy() {
    // Cleanup when component is removed
    console.log('ExampleOnly component destroyed');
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

// Auto-initialization for all example-only components on page (browser only)
function initExampleOnlys() {
  const elements = document.querySelectorAll('[data-component="example-only"]');
  elements.forEach(el => new ExampleOnly(el, {
    content: el.textContent
  }));
}

onDomReady(initExampleOnlys);
