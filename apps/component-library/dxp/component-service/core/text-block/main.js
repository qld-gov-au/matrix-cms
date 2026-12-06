// Utility to sanitize content for XSS prevention
function xssSafeContent(content) {
  if (!content) return '';
  if (typeof document === 'undefined') {
    // Node.js environment - escape HTML entities
    return String(content)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
  // Browser environment
  const div = document.createElement('div');
  div.textContent = String(content);
  return div.innerHTML;
}

// DXP Export - called by Squiz DXP platform
export default {
  async main({ content = '', alignment = 'left' }) {
    return `
      <div class="text-block text-block--${alignment}">
        <p>${xssSafeContent(content)}</p>
      </div>
    `;
  }
};

// Matrix-CMS Export - for internal app usage
export class TextBlock {
  constructor(element, options = {}) {
    this.element = element;
    this.options = options;
    this.alignment = options.alignment || 'left';
    this.content = options.content || '';
    this.init();
  }

  init() {
    // Component initialization
    if (this.element) {
      this.element.classList.add(`text-block--${this.alignment}`);
    }
    console.log('TextBlock component initialized', { alignment: this.alignment, content: this.content });
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Setup component-specific event listeners
    // This is where interactive behavior would be added
  }

  destroy() {
    // Cleanup when component is removed
    console.log('TextBlock component destroyed');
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

  setAlignment(alignment) {
    this.alignment = alignment;
    if (this.element) {
      this.element.className = `text-block text-block--${alignment}`;
    }
  }
}

// Auto-initialization for all text-block components on page (browser only)
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTextBlocks);
  } else {
    initTextBlocks();
  }

  function initTextBlocks() {
    const elements = document.querySelectorAll('[data-component="text-block"]');
    elements.forEach(el => new TextBlock(el, {
      alignment: el.dataset.alignment || 'left',
      content: el.textContent
    }));
  }
}
