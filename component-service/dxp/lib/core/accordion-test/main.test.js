import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import Accordion, { AccordionTest } from './main.js';

const mockData = JSON.parse(readFileSync(new URL('./example.data.json', import.meta.url), 'utf8'));

describe('Accordion', () => {
    it('renders the default example data', async () => {
        const result = await Accordion.main(mockData);

        assert.match(result, /class="accordion-group"/);
        assert.match(result, /id="accordion-group-1"/);
        assert.match(result, /accordion-toggle-btn/);
        assert.equal([...result.matchAll(/class="accordion-item"/g)].length, mockData.accordionItems.length);
        assert.match(result, /<h2 class="accordion-header" id="heading-One">/);
    });

    it('defaults the heading tag to h2 and honours a custom one', async () => {
        const { headingTag, ...rest } = mockData;
        assert.match(await Accordion.main(rest), /<h2 class="accordion-header"/);
        assert.match(await Accordion.main({ ...rest, headingTag: 'h4' }), /<h4 class="accordion-header"/);
        await assert.rejects(Accordion.main({ ...rest, headingTag: 'div' }), /headingTag must be/);
    });

    it('omits the toggle all button when toggleAll is false', async () => {
        const result = await Accordion.main({ ...mockData, toggleAll: false });

        assert.doesNotMatch(result, /accordion-toggle-btn/);
    });

    it('escapes the title and renders sanitised rich-text content', async () => {
        const result = await Accordion.main({
            groupId: 'g',
            accordionItems: [{ id: 'x', title: '<Panel>', content: '<h2>test</h2><img src="/a.png" onerror="alert(1)">' }],
        });

        assert.match(result, /&lt;Panel&gt;/);
        assert.match(result, /<h2>test<\/h2>/);
        assert.doesNotMatch(result, /onerror/);
    });

    it('returns an empty string for empty input', async () => {
        assert.equal(await Accordion.main({}), '');
        assert.equal(await Accordion.main(), '');
        assert.equal(await Accordion.main({ groupId: 'g', accordionItems: [] }), '');
    });

    it('mounts the accordion in a Matrix CMS container', () => {
        const element = { innerHTML: '' };
        new AccordionTest(element, mockData);

        assert.match(element.innerHTML, /id="collapse-One"/);
        assert.match(element.innerHTML, /Second panel/);
    });
});