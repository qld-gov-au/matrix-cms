import { onDomReady, xssSafeContent } from '@matrix-cms/utils';

// DXP Export - called by Squiz DXP platform
export default {
  async main({ content = '' }) {
    return `
      <div class="chart-example">
        <p>${xssSafeContent(content)}</p>
      </div>
    `;
  }
};

// Matrix-CMS Export - for internal app usage
export class ChartExample {
  constructor(element, options = {}) {
    this.element = element;
    this.options = options;
    this.content = options.content || '';
    this.init();
  }

  init() {
    console.log('ChartExample component initialized', { content: this.content });
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Setup component-specific event listeners
    // This is where interactive behavior would be added
  }

  destroy() {
    // Cleanup when component is removed
    console.log('ChartExample component destroyed');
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

// Auto-initialization for all chart-example components on page (browser only)
function initChartExamples() {
  const elements = document.querySelectorAll('[data-component="chart-example"]');
  elements.forEach(el => new ChartExample(el, {
    content: el.textContent
  }));
}

onDomReady(initChartExamples);
