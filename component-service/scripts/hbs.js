import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Handlebars from 'handlebars';

const QGDS = '@qld-gov-au/qgds-bootstrap5';
const appRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const qgdsSrc = path.join(appRoot, 'node_modules', QGDS, 'src');
// Absolute, so templates inside QGDS (which doesn't install Handlebars) share our single runtime and its helpers.
const runtimeUrl = pathToFileURL(createRequire(import.meta.url).resolve('handlebars/runtime.js')).href;

/**
 * Maps `@qld-gov-au/qgds-bootstrap5/src/...` to the installed file. The package's `exports` map
 * hides its source, but that is where the `.hbs` templates and helpers live.
 */
export function resolveQgdsPath(specifier) {
    if (!specifier.startsWith(`${QGDS}/src/`)) return null;
    const file = path.resolve(qgdsSrc, specifier.slice(`${QGDS}/src/`.length));
    if (!file.startsWith(qgdsSrc + path.sep)) {
        throw new Error(`"${specifier}" resolves outside ${QGDS}/src.`);
    }
    return file;
}

/** Turns a `.hbs` source into an ES module whose default export is the precompiled template. */
export function precompileHbs(source) {
    return `import Handlebars from ${JSON.stringify(runtimeUrl)};\nexport default Handlebars.template(${Handlebars.precompile(source)});\n`;
}

export function hbsPlugin() {
    return {
        name: 'hbs',
        setup(build) {
            build.onResolve({ filter: /^@qld-gov-au\/qgds-bootstrap5\/src\// }, (args) => ({ path: resolveQgdsPath(args.path) }));
            build.onResolve({ filter: /^file:/ }, (args) => ({ path: fileURLToPath(args.path) }));
            build.onLoad({ filter: /\.hbs$/ }, async (args) => ({
                contents: precompileHbs(await fs.promises.readFile(args.path, 'utf8')),
                loader: 'js',
                resolveDir: path.dirname(args.path),
            }));
        },
    };
}
