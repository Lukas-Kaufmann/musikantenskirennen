import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

import { inline } from '../../tools/build-page.mjs';
import { root, scriptFiles } from './load.mjs';

const pageDir = join(root, 'page');
let outDir;
let built;

before(() => {
  outDir = mkdtempSync(join(tmpdir(), 'msk-build-'));
  const outPath = join(outDir, 'nested', 'Musikantenskirennen.html');
  execFileSync(process.execPath, [join(root, 'tools', 'build-page.mjs'), outPath], {
    stdio: 'pipe',
  });
  built = readFileSync(outPath, 'utf8');
});

after(() => rmSync(outDir, { recursive: true, force: true }));

function count(haystack, needle) {
  return haystack.split(needle).length - 1;
}

test('the built page references no external stylesheet, script or web address', () => {
  assert.doesNotMatch(built, /<script\b[^>]*\bsrc\s*=/i);
  assert.doesNotMatch(built, /<link\b[^>]*stylesheet/i);
  assert.doesNotMatch(built, /\b(?:src|href)\s*=\s*["']?\s*(?:https?:)?\/\//i);
});

test('the built page holds the stylesheet and every script once, in page order', () => {
  const css = readFileSync(join(pageDir, 'style.css'), 'utf8');
  assert.ok(css.trim(), 'style.css is not empty');
  assert.equal(count(built, css), 1);

  const files = scriptFiles();
  assert.ok(files.length > 1);
  let last = built.indexOf(css);
  for (const file of files) {
    const content = readFileSync(join(pageDir, file), 'utf8');
    if (!content.trim()) continue;
    const expected = content.replace(/<\/script/gi, '<\\/script');
    assert.equal(count(built, expected), 1, `${file} appears once`);
    const at = built.indexOf(expected);
    assert.ok(at > last, `${file} comes after the files before it`);
    last = at;
  }
});

test('the built page carries the build date and commit', () => {
  const match = built.match(/<span id="build-stamp">([^<]*)<\/span>/);
  assert.ok(match, 'build stamp present');
  assert.match(match[1], /^Version \d{4}-\d{2}-\d{2}(?: · [0-9a-f]{4,})?$/);

  let commit = null;
  try {
    commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, stdio: 'pipe' })
      .toString()
      .trim();
  } catch {
    // Without git the stamp carries the date only.
  }
  if (commit) assert.ok(match[1].endsWith(` · ${commit}`), match[1]);
});

test('inlined scripts cannot close their script element early', () => {
  const html = '<head><link rel="stylesheet" href="a.css"></head>'
    + '<body><script src="b.js"></script></body>';
  const files = { 'a.css': 'p { color: red }', 'b.js': "var s = '</script><b>$&</b>';" };
  const out = inline(html, (src) => files[src]);
  assert.equal(count(out.toLowerCase(), '</script'), 1);
  assert.ok(out.includes("var s = '<\\/script><b>$&</b>';"));
  assert.ok(out.includes('<style>\np { color: red }'));
});
