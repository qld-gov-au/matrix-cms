import template from '@qld-gov-au/qgds-bootstrap5/src/components/bs5/accordion/accordion.hbs';
import { createQgdsRenderer, qgdsRichText } from '../../../../src/scripts/qgds-template.js';

const HEADING_TAGS = ['h2', 'h3', 'h4', 'h5', 'h6'];

/** Maps manifest input onto the QGDS template, or returns null when there are no panels. */
export function toTemplateData(input) {
    const {groupId, toggleAll, headingTag, accordionItems} = input || {};
    const tag = headingTag || 'h2';
    if (!HEADING_TAGS.includes(tag)) {
        throw new TypeError('headingTag must be h2, h3, h4, h5 or h6.');
    }

    const items = (accordionItems || []).map((item, index) => ({
        id: item?.id || '',
        title: item?.title,
        expanded: Boolean(item?.expanded),
        content: qgdsRichText(item?.content),
        // Rendered once QGDS's accordion.hbs supports Squiz inline-editing hooks.
        sqFieldTitle: `accordionItems[${index}].title`,
        sqFieldContent: `accordionItems[${index}].content`,
    }));

    return items.length ? {
        groupid: groupId,
        toggleAll: Boolean(toggleAll),
        headingTag: tag,
        accordionItems: items,
    } : null;
}

const renderAccordion = createQgdsRenderer(template, toTemplateData);

export default {
    async main(input) {
        return renderAccordion(input);
    },
};

export class Accordion {
    constructor(element, input) {
        this.element = element;
        this.element.innerHTML = renderAccordion(input);
    }
}
