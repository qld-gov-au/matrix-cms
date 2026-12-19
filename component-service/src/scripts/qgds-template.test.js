import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import Handlebars from 'handlebars/runtime.js';
import { createQgdsRenderer, qgdsRichText } from './qgds-template.js';

describe('QGDS template adapter', () => {
    it('renders data mapped from component inputs', () => {
        const render = createQgdsRenderer(({ title }) => `<h2>${Handlebars.escapeExpression(title)}</h2>`,
            (input) => ({ title: input.label }));

        assert.equal(render({ label: '<Panel>' }), '<h2>&lt;Panel&gt;</h2>');
    });

    it('skips rendering when the mapper returns null', () => {
        const render = createQgdsRenderer(() => assert.fail('Template should not run'), () => null);

        assert.equal(render({}), '');
    });

    it('preserves allowed rich-text markup while removing unsafe attributes', () => {
        const content = qgdsRichText('<p>Panel</p><img src="/a.png" onerror="alert(1)">');
        const escaped = Handlebars.escapeExpression(content);

        assert.match(escaped, /^<p>Panel<\/p>/);
        assert.doesNotMatch(escaped, /onerror/i);
    });
});
