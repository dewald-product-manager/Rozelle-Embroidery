// Publish the built site to GitHub Pages, on the gh-pages branch of this repository's origin.
//   node build.mjs && node tools/pages.mjs            build, then publish
//   node tools/pages.mjs --dry [--out <dir>]          write the Pages copy only, to check it before publishing
//
// The copy differs from site/ in three ways:
// - Pages serves a project from /<repo>/, so every root-relative link gets that prefix: HTML attributes, srcset, CSS
//   url(), and quoted paths in scripts and the import map;
// - server-only files stay out: Pages would serve the PHP quote handler as plain text, and .htaccess and .user.ini
//   mean nothing there;
// - every page carries noindex, so the copy never competes in search with the real site (its canonical links still
//   point there).
// The quote form cannot send from Pages, which runs no PHP; everything else works as on the real host.
import { execFileSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: root, encoding: 'utf8' }).trim();
const [, owner, repo] = remote.match(/github\.com[/:]([^/]+)\/(.+?)(?:\.git)?$/) ?? [];
if (!repo) throw new Error(`origin is not a GitHub repository: ${remote}`);
const base = repo.toLowerCase() === `${owner.toLowerCase()}.github.io` ? '' : `/${repo}`;
const url = `https://${owner.toLowerCase()}.github.io${base}/`;
const out = resolve(arg('--out') ?? join(tmpdir(), `pages-${repo}`));

rmSync(out, { recursive: true, force: true });
cpSync(join(root, 'site'), out, { recursive: true, filter: (p) => !/^\.|\.php$/.test(basename(p)) });

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Only paths that start with one of the site's own top-level folders or files: '/assets/…', "/quote/", `/assets/…`.
const tops = readdirSync(join(root, 'site')).filter((n) => !n.startsWith('.')).map(esc).join('|');
const quoted = new RegExp(`(['"\`])/(${tops})(?=[/?#'"\`])`, 'g');
const inCss = new RegExp(`(url\\(['"]?)/(${tops})(?=[/?#'")])`, 'g');
let pages = 0;
for (const file of walk(out)) {
  const ext = extname(file);
  if (!['.html', '.css', '.js', '.json'].includes(ext)) continue;
  const was = readFileSync(file, 'utf8');
  let t = was;
  if (base) {
    t = t.replace(quoted, `$1${base}/$2`);
    if (ext === '.css' || ext === '.html') t = t.replace(inCss, `$1${base}/$2`);
    if (ext === '.html') {
      t = t.replace(/(\s(?:image)?srcset=")([^"]*)"/g, (_, a, v) => `${a}${v.replace(/(,\s*)\/(?!\/)/g, `$1${base}/`)}"`);
      t = t.replace(/(\s(?:href|action)=)(["'])\/\2/g, `$1$2${base}/$2`);
      t = t.replace(/(content="\d+;\s*url=)\/(?!\/)/g, `$1${base}/`); // an old address's redirect page
    }
    if (ext === '.js') t = t.replace(/(location\.pathname [!=]==? )'\/'/g, `$1'${base}/'`);
  }
  if (ext === '.html') { t = t.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex">'); pages++; }
  if (t !== was) writeFileSync(file, t);
}
writeFileSync(join(out, '.nojekyll'), '');

if (process.argv.includes('--dry')) {
  console.log(`Pages copy of ${pages} pages in ${out}\nIt would be served at ${url}`);
} else {
  const git = (...a) => execFileSync('git', a, { cwd: out, stdio: 'inherit' });
  git('init', '-q', '-b', 'gh-pages');
  git('add', '-A');
  git('commit', '-q', '-m', 'Publish the site');
  git('push', '-q', '--force', remote, 'gh-pages');
  console.log(`Published ${pages} pages to the gh-pages branch of ${owner}/${repo}.\nWith Pages on for that branch, the site is at ${url}`);
}
