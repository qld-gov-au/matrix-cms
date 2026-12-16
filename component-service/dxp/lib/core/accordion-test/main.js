import {sanitizeHtml, xssSafeContent} from '@matrix-cms/utils';

function renderAccordionItem(headingTag, item, index) {
    const itemId = xssSafeContent(item?.id || '');
    const expanded = Boolean(item.expanded);
    return `
    <div class="accordion-item">
      <${headingTag} class="accordion-header" id="heading-${itemId}">
          <button class="accordion-button ${expanded ? '' : 'collapsed'}" type="button"
                  data-bs-toggle="collapse" data-bs-target="#collapse-${itemId}"
                  aria-expanded="${expanded}" aria-controls="collapse-${itemId}" data-sq-field="accordionItems[${index}].title">
              ${xssSafeContent(item.title)}
          </button>
      </${headingTag}>

      <div id="collapse-${itemId}" class="accordion-collapse collapse ${expanded ? 'show' : ''}"
          aria-labelledby="heading-${itemId}">
          <div class="accordion-body" data-sq-field="accordionItems[${index}].content">
              ${sanitizeHtml(item.content)}
          </div>
      </div>
    </div>
  `;
}

function renderToggleAll() {
    return `
        <div class="accordion-toggle">
            <button class="accordion-toggle-btn accordion-toggle-btn--closed" type="button">Open all</button>
        </div>
    `;
}

function renderAccordion(input) {
    const {groupId, toggleAll, headingTag, wrapperClasses, accordionItems} = input || {};
    const tag = headingTag || 'h2';
    if (!['h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
        throw new TypeError('headingTag must be h2, h3, h4, h5 or h6.');
    }

    const items = (accordionItems || []).map((item, index) => renderAccordionItem(tag, item, index)).join('');
    if (!items) {
        return '';
    }

    return `
        <div class="${xssSafeContent(wrapperClasses)}">
            <div class="accordion-group">
                ${toggleAll ? renderToggleAll() : ''}
                <div class="accordion" id="${xssSafeContent(groupId)}">${items}</div>
            </div>
        </div>
    `;
}

export default {
    async main(input) {
        return renderAccordion(input);
    },
};

export class AccordionTest {
    constructor(element, input) {
        this.element = element;
        this.element.innerHTML = renderAccordion(input);
    }
}