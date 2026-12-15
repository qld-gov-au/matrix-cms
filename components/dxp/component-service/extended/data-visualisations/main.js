import { onDomReady, xssSafeContent } from '@matrix-cms/utils';

// DXP Export - called by Squiz DXP platform
export default {
  async main({ content = '' }) {
    return `
      <div class="data-visualisations">
        <p>${xssSafeContent(content)}</p>
      </div>
    `;
  }
};

// Matrix-CMS Export - for internal app usage
export class DataVisualisations {
  constructor(element, options = {}) {
    this.element = element;
    this.options = options;
    this.content = options.content || '';
    this.init();
  }

  init() {
    console.log('DataVisualisations component initialized', { content: this.content });
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Setup component-specific event listeners
    // This is where interactive behavior would be added
  }

  destroy() {
    // Cleanup when component is removed
    console.log('DataVisualisations component destroyed');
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

// Auto-initialization for all data-visualisations components on page (browser only)
function initDataVisualisationss() {
  const elements = document.querySelectorAll('[data-component="data-visualisations"]');
  elements.forEach(el => new DataVisualisations(el, {
    content: el.textContent
  }));
}

onDomReady(initDataVisualisationss);
