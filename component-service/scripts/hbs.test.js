import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import * as esbuild from 'esbuild';
import { hbsPlugin, resolveQgdsPath } from './hbs.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hbs-'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('hbs', () => {
    it('resolves QGDS source paths and rejects paths outside the package src', () => {
        assert.ok(fs.existsSync(resolveQgdsPath('@qld-gov-au/qgds-bootstrap5/src/components/bs5/accordion/accordion.hbs')));
        assert.equal(resolveQgdsPath('handlebars'), null);
        assert.throws(() => resolveQgdsPath('@qld-gov-au/qgds-bootstrap5/src/../package.json'), /outside/);
    });

    it('bundles a precompiled, escaping template without the Handlebars compiler', async () => {
        fs.writeFileSync(path.join(tmp, 'card.hbs'), '<p>{{title}}</p>{{{body}}}');
        fs.writeFileSync(path.join(tmp, 'entry.js'), "import t from './card.hbs'; export default t;");
        const outfile = path.join(tmp, 'out.js');
        await esbuild.build({ entryPoints: [path.join(tmp, 'entry.js')], outfile, bundle: true, format: 'esm', platform: 'neutral', plugins: [hbsPlugin()], logLevel: 'silent' });

        const bundle = fs.readFileSync(outfile, 'utf8');
        assert.doesNotMatch(bundle, /new Function|JavaScriptCompiler/);
        const { default: template } = await import(outfile);
        assert.equal(template({ title: '<b>', body: '<i>ok</i>' }), '<p>&lt;b&gt;</p><i>ok</i>');
    });
});
