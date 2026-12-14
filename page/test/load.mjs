// Runs the page scripts in Node the way the browser does: in the order page/index.html lists
// them, in one global scope that is also `window`. There is no DOM.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const pageDir = join(root, 'page');

// Script paths relative to page/, in load order.
export function scriptFiles() {
  const html = readFileSync(join(pageDir, 'index.html'), 'utf8');
  return [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((m) => m[1]);
}

export function load(options = {}) {
  const language = options.language ?? 'de-AT';
  const context = vm.createContext({
    navigator: { language, languages: [language] },
    addEventListener() {},
    removeEventListener() {},
    console,
    setTimeout,
    clearTimeout,
    // Web APIs a vm context lacks; JavaScript builtins come from the context itself.
    TextEncoder,
    TextDecoder,
    ...options.globals,
  });
  context.window = vm.runInContext('globalThis', context);
  for (const src of scriptFiles()) {
    const filename = join(pageDir, src);
    vm.runInContext(readFileSync(filename, 'utf8'), context, { filename });
  }
  return context.MSK;
}
