// Lets `node --test` import `.hbs` templates and QGDS source files the same way the esbuild build does.
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { precompileHbs, resolveQgdsPath } from './hbs.js';

registerHooks({
    resolve(specifier, context, nextResolve) {
        const file = resolveQgdsPath(specifier);
        return file ? { url: pathToFileURL(file).href, shortCircuit: true } : nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
        if (!url.endsWith('.hbs')) return nextLoad(url, context);
        return { format: 'module', source: precompileHbs(fs.readFileSync(fileURLToPath(url), 'utf8')), shortCircuit: true };
    },
});
