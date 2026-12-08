#!/usr/bin/env node
// Scaffolds a new Squiz Component Service component from scripts/template/.
// The build discovers components automatically, so nothing else needs editing.
//
//   pnpm scaffold                                     answer the prompts
//   pnpm scaffold --tier extended --name hero-banner  skip the prompts

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath, pathToFileURL } from 'url';
import { parseArgs } from 'util';
import {
  COMPONENT_NAME_PATTERN,
  COMPONENT_TIERS,
  componentServiceDir,
  findComponents,
  pascalCase
} from './components.js';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.join(scriptsDir, 'template');
const PLACEHOLDER_FILES = new Set(['.gitkeep']);
const TEXT_EXTENSIONS = new Set(['.html', '.js', '.json', '.md', '.scss']);

export const defaultLibraryRoot = path.join(scriptsDir, '..');

export function componentNames(name) {
  const words = name.split('-');
  const pascal = pascalCase(name);
  return {
    kebab: name,
    pascal,
    camel: pascal.charAt(0).toLowerCase() + pascal.slice(1),
    title: words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    lower: words.join(' ')
  };
}

function fillTemplate(text, names) {
  return text
    .replaceAll('__component-name__', names.kebab)
    .replaceAll('__ComponentName__', names.pascal)
    .replaceAll('__componentName__', names.camel)
    .replaceAll('__Component Name__', names.title)
    .replaceAll('__component name__', names.lower);
}

function isPlaceholderDir(dir) {
  return fs.readdirSync(dir).every((file) => PLACEHOLDER_FILES.has(file));
}

/** Returns an error message, or null if the component can be created. */
export function validateComponent({ libraryRoot = defaultLibraryRoot, tier, name }) {
  if (!COMPONENT_TIERS.includes(tier)) {
    return `Tier must be one of: ${COMPONENT_TIERS.join(', ')}.`;
  }
  if (typeof name !== 'string' || !COMPONENT_NAME_PATTERN.test(name)) {
    return 'Use kebab-case: lowercase letters and numbers separated by single hyphens, e.g. hero-banner.';
  }
  const existing = findComponents(libraryRoot).find((component) => component.name === name);
  if (existing) {
    return `A component named "${name}" already exists in ${existing.tier}.`;
  }
  const targetDir = path.join(componentServiceDir(libraryRoot), tier, name);
  if (fs.existsSync(targetDir) && !isPlaceholderDir(targetDir)) {
    return `${path.relative(libraryRoot, targetDir)} already exists and is not empty.`;
  }
  return null;
}

function copyTemplate(sourceDir, targetDir, names, created) {
  fs.mkdirSync(targetDir, { recursive: true });
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, fillTemplate(entry.name, names));
    if (entry.isDirectory()) {
      copyTemplate(sourcePath, targetPath, names, created);
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) {
      fs.writeFileSync(targetPath, fillTemplate(fs.readFileSync(sourcePath, 'utf8'), names));
      created.push(targetPath);
    } else {
      fs.copyFileSync(sourcePath, targetPath);
      created.push(targetPath);
    }
  }
}

/** Creates dxp/component-service/<tier>/<name> from scripts/template/. */
export function createComponent({ libraryRoot = defaultLibraryRoot, tier, name, templateDir = TEMPLATE_DIR }) {
  const error = validateComponent({ libraryRoot, tier, name });
  if (error) throw new Error(error);

  const names = componentNames(name);
  const targetDir = path.join(componentServiceDir(libraryRoot), tier, name);
  if (fs.existsSync(targetDir)) fs.rmSync(targetDir, { recursive: true });
  const created = [];
  try {
    copyTemplate(templateDir, targetDir, names, created);
  } catch (copyError) {
    fs.rmSync(targetDir, { recursive: true, force: true });
    throw copyError;
  }

  return { dir: targetDir, name, tier, className: names.pascal, created };
}

function createPrompter(input, output) {
  const rl = readline.createInterface({ input, output, terminal: Boolean(input.isTTY) });
  const lines = rl[Symbol.asyncIterator]();
  let closed = false;
  rl.on('close', () => {
    closed = true;
  });

  async function ask(question, parse) {
    for (;;) {
      // Piped input can close readline while answers are still buffered in the iterator.
      if (closed) {
        output.write(`${question} `);
      } else {
        rl.setPrompt(`${question} `);
        rl.prompt();
      }
      const { value, done } = await lines.next();
      if (done) throw new Error('No answer received.');
      const result = parse(value.trim());
      if (!result.error) return result.value;
      output.write(`  ${result.error}\n`);
    }
  }

  return { ask, close: () => rl.close() };
}

function parseYesNo(answer) {
  if (answer === '' || /^y(es)?$/i.test(answer)) return { value: true };
  if (/^no?$/i.test(answer)) return { value: false };
  return { error: 'Answer y or n.' };
}

function parseTier(answer) {
  const value = answer === '' ? 'core' : answer.toLowerCase();
  const tier = COMPONENT_TIERS.find((option) => option === value || option.charAt(0) === value);
  return tier ? { value: tier } : { error: `Answer ${COMPONENT_TIERS.join(' or ')}.` };
}

const relative = (file) => path.relative(process.cwd(), file) || '.';

export async function runCli({
  argv = process.argv.slice(2),
  input = process.stdin,
  output = process.stdout,
  libraryRoot = defaultLibraryRoot
} = {}) {
  const { values } = parseArgs({
    args: argv,
    options: {
      tier: { type: 'string' },
      name: { type: 'string' },
      help: { type: 'boolean', short: 'h' }
    }
  });

  if (values.help) {
    output.write('Usage: pnpm scaffold [--tier core|extended] [--name component-name]\n');
    return null;
  }

  const needsPrompt = !values.tier || !values.name;
  const prompter = needsPrompt ? createPrompter(input, output) : null;

  try {
    if (!values.tier && !values.name) {
      const isComponent = await prompter.ask('Is it a component (Squiz component service)? (Y/n)', parseYesNo);
      if (!isComponent) {
        output.write('Only Squiz component service components can be scaffolded at the moment.\n');
        return null;
      }
    }

    let tier = values.tier;
    if (!tier) {
      tier = await prompter.ask(`Is it core or extended? (${COMPONENT_TIERS.join('/')}, default core)`, parseTier);
    } else if (!COMPONENT_TIERS.includes(tier)) {
      throw new Error(`--tier must be one of: ${COMPONENT_TIERS.join(', ')}.`);
    }

    let name = values.name;
    if (!name) {
      name = await prompter.ask('What is the name? (kebab-case, e.g. hero-banner)', (answer) => {
        const error = validateComponent({ libraryRoot, tier, name: answer });
        return error ? { error } : { value: answer };
      });
    }

    const result = createComponent({ libraryRoot, tier, name });
    output.write(`\nCreated ${result.className} in ${relative(result.dir)}\n`);
    output.write('\nNext: edit manifest.json, main.js and the SCSS, then run pnpm build (or keep pnpm dev running).\n');
    return result;
  } finally {
    prompter?.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runCli().catch((error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}
