// Contract every component must meet. Components are discovered, never listed here;
// their own behaviour is tested by the main.test.js inside each component folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { pascalCase } from './components.js';
import { appRoot, discoverComponents } from './library.js';

for (const { name, tier, dir } of discoverComponents(appRoot)) {
  test(`${tier}/${name} meets the component contract`, async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    assert.equal(manifest.name, name, 'manifest name must match the folder name');

    const mainFunction = manifest.functions?.find((fn) => fn.name === manifest.mainFunction);
    assert.ok(mainFunction, `manifest mainFunction "${manifest.mainFunction}" must be listed in functions`);
    const entry = path.join(dir, mainFunction.entry);
    assert.ok(fs.existsSync(entry), `${mainFunction.entry} must exist`);

    const module = await import(pathToFileURL(entry).href);
    assert.equal(typeof module.default?.[manifest.mainFunction], 'function', `default export must have ${manifest.mainFunction}()`);
    assert.equal(typeof module[pascalCase(name)], 'function', `${mainFunction.entry} must export class ${pascalCase(name)}`);

    const examplePath = path.join(dir, 'example.data.json');
    const example = fs.existsSync(examplePath) ? JSON.parse(fs.readFileSync(examplePath, 'utf8')) : {};
    assert.equal(typeof (await module.default[manifest.mainFunction](example)), 'string', 'main() must return HTML');

    const ownTests = fs.readdirSync(dir).filter((file) => file.endsWith('.test.js'));
    assert.ok(ownTests.length > 0, 'add a main.test.js with the component\'s own tests');
  });
}
