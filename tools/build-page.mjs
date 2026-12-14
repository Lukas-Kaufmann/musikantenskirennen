// Assembles page/index.html, its stylesheet and scripts into one file that works opened from
// disk, and stamps the build date and commit into its footer.
//
// Usage: node tools/build-page.mjs [outPath]   (default: dist/Musikantenskirennen.html)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pageDir = join(root, 'page');

// `read(path)` returns the content of a file the page references, path relative to the page.
export function inline(html, read) {
  return html
    .replace(/<link\b[^>]*>/gi, (tag) => {
      if (!/\brel=["']?stylesheet\b/i.test(tag)) return tag;
      return `<style>\n${read(attribute(tag, 'href'))}</style>`;
    })
    .replace(/<script\b[^>]*\bsrc=[^>]*>\s*<\/script>/gi, (tag) => {
      // Inside a script element any `</script` ends it, even within a string.
      const code = read(attribute(tag, 'src')).replace(/<\/script/gi, '<\\/script');
      return `<script>\n${code}</script>`;
    });
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=["']([^"']+)["']`, 'i'));
  if (!match) throw new Error(`No ${name} in ${tag}`);
  return match[1];
}

function version() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  try {
    const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: root,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim();
    return `Version ${date} · ${commit}`;
  } catch {
    return `Version ${date}`;
  }
}

function build(outPath) {
  const html = readFileSync(join(pageDir, 'index.html'), 'utf8');
  let stamped = false;
  const stampedHtml = html.replace(/(<span id="build-stamp">)[^<]*(<\/span>)/, (_, open, close) => {
    stamped = true;
    return open + version() + close;
  });
  if (!stamped) throw new Error('page/index.html has no <span id="build-stamp">');
  const page = inline(stampedHtml, (src) => readFileSync(join(pageDir, src), 'utf8'));
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, page);
  console.log(`Wrote ${outPath}`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build(resolve(process.argv[2] ?? join(root, 'dist', 'Musikantenskirennen.html')));
}
