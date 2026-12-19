import Handlebars from 'handlebars/runtime.js';
import registerQgdsHelpers from '@qld-gov-au/qgds-bootstrap5/src/js/handlebars.helpers.js';
import { sanitizeHtml } from '@matrix-cms/utils';

registerQgdsHelpers(Handlebars);

export function qgdsRichText(content) {
    return new Handlebars.SafeString(sanitizeHtml(content));
}

export function createQgdsRenderer(template, toTemplateData) {
    return (input) => {
        const data = toTemplateData(input);
        return data === null ? '' : template(data);
    };
}
