import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import component, { Accordion, toTemplateData } from './main.js';

const mockData = JSON.parse(readFileSync(new URL('./example.data.json', import.meta.url), 'utf8'));

describe('Accordion', () => {
    it('renders the default example data', async () => {
        const result = await component.main(mockData);

        assert.match(result, /class="accordion-group"/);
        assert.match(result, /id="accordion-group-1"/);
        assert.match(result, /accordion-toggle-btn/);
        assert.equal([...result.matchAll(/class="accordion-item"/g)].length, mockData.accordionItems.length);
        assert.match(result, /<h2 class="accordion-header" id="heading-One">/);
    });

    it('defaults the heading tag to h2 and honours a custom one', async () => {
        const { headingTag, ...rest } = mockData;
        assert.match(await component.main(rest), /<h2 class="accordion-header"/);
        assert.match(await component.main({ ...rest, headingTag: 'h4' }), /<h4 class="accordion-header"/);
        await assert.rejects(component.main({ ...rest, headingTag: 'div' }), /headingTag must be/);
    });

    it('omits the toggle all button when toggleAll is false', async () => {
        const result = await component.main({ ...mockData, toggleAll: false });

        assert.doesNotMatch(result, /accordion-toggle-btn/);
    });

    it('escapes the title and renders sanitised rich-text content', async () => {
        const result = await component.main({
            groupId: 'g',
            accordionItems: [{ id: 'x', title: '<Panel>', content: '<h2>test</h2><img src="/a.png" onerror="alert(1)">' }],
        });

        assert.match(result, /&lt;Panel&gt;/);
        assert.match(result, /<h2>test<\/h2>/);
        assert.doesNotMatch(result, /onerror/);
    });

    it('renders the QGDS accordion template markup', async () => {
        const result = await component.main(mockData);

        assert.match(result, /QGDS Component: Accordion/);
        assert.match(result, /id="collapse-One"[^>]*role="region">/);
        assert.match(result, /id="collapse-Two"[^>]*role="region" hidden="until-found">/);
    });

    it('escapes hostile titles and ids', async () => {
        const result = await component.main({
            groupId: '"><script>alert(1)</script>',
            accordionItems: [{ id: '"><script>alert(2)</script>', title: '<script>alert(3)</script>', content: '<script>alert(4)</script>' }],
        });

        assert.doesNotMatch(result, /<script/i);
        assert.match(result, /&lt;script&gt;alert\(3\)/);
    });

    it('passes Squiz inline-editing field paths to the template', () => {
        const { accordionItems } = toTemplateData(mockData);

        assert.equal(accordionItems[1].sqFieldTitle, 'accordionItems[1].title');
        assert.equal(accordionItems[1].sqFieldContent, 'accordionItems[1].content');
    });

    it('returns an empty string for empty input', async () => {
        assert.equal(await component.main({}), '');
        assert.equal(await component.main(), '');
        assert.equal(await component.main({ groupId: 'g', accordionItems: [] }), '');
    });

    it('mounts the accordion in a Matrix CMS container', () => {
        const element = { innerHTML: '' };
        new Accordion(element, mockData);

        assert.match(element.innerHTML, /id="collapse-One"/);
        assert.match(element.innerHTML, /Second panel/);
    });
});