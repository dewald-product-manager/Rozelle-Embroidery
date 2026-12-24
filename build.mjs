// Builds the static site into ./site. No dependencies: `node build.mjs`
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, SITE } from './src/lib.mjs';
import home from './src/pages/home.mjs';
import services from './src/pages/services.mjs';
import clothing from './src/pages/clothing.mjs';
import design from './src/pages/design.mjs';
import sectors from './src/pages/sectors.mjs';
import journal from './src/pages/journal.mjs';
import utility from './src/pages/utility.mjs';
import studio from './src/pages/studio.mjs';

const root = dirname(fileURLToPath(import.meta.url)), out = join(root, 'site');
const pages = [...home, ...services, ...design, ...clothing, ...sectors, ...journal, ...utility, ...studio];

const seen = new Map();
for (const p of pages) for (const k of ['path', 'title', 'desc']) {
  const id = `${k}:${p[k]}`;
  if (seen.has(id)) throw new Error(`Duplicate ${k}: ${p[k]}`);
  seen.set(id, p);
}

await rm(out, { recursive: true, force: true });
await cp(join(root, 'src/assets'), join(out, 'assets'), { recursive: true });
await cp(join(root, 'src/assets/img/favicon.ico'), join(out, 'favicon.ico'));
await cp(join(root, 'src/send-quote.php'), join(out, 'send-quote.php'));
await cp(join(root, 'src/.user.ini'), join(out, '.user.ini'));

// Versions. Every CSS, JS and font address carries ?v=<content hash>, so the server can let browsers keep those files for a
// year (see .htaccess) and a changed file still reaches every visitor on their next page. Scripts import each other by plain
// names; the import map at the top of each page gives those imports their versions too.
// Style sheets are served without their comments and spare spaces: about a quarter smaller once compressed, and the page
// waits for its style sheet before it shows anything. The sources in src/ keep their notes. Quoted strings are set aside
// first, so text in content: '' and font names is never touched.
const minCss = (css) => {
  const kept = [];
  return css
    .replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (m) => (m.startsWith('/*') ? '' : `\0${kept.push(m) - 1}\0`))
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()
    .replace(/\0(\d+)\0/g, (_, i) => kept[i]);
};
const hashOf = (data) => createHash('sha256').update(data).digest('hex').slice(0, 10);
const V = new Map();
for (const dir of ['js', 'fonts']) for (const f of await readdir(join(out, 'assets', dir))) {
  if (/\.(js|woff2)$/.test(f)) V.set(`/assets/${dir}/${f}`, hashOf(await readFile(join(out, 'assets', dir, f))));
}
for (const f of (await readdir(join(out, 'assets/css'))).filter((n) => n.endsWith('.css'))) {
  // The fonts and pictures a style sheet names get their versions first; then the sheet is hashed as it will be served.
  const file = join(out, 'assets/css', f);
  let css = await readFile(file, 'utf8');
  for (const u of new Set([...css.matchAll(/url\((\/assets\/[^)?#]+)\)/g)].map((m) => m[1]))) {
    css = css.replaceAll(`url(${u})`, `url(${u}?v=${V.get(u) ?? hashOf(await readFile(join(out, u)))})`);
  }
  css = minCss(css);
  await writeFile(file, css);
  V.set(`/assets/css/${f}`, hashOf(css));
}
const importMap = `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries([...V].filter(([u]) => u.endsWith('.js')).map(([u, v]) => [u, `${u}?v=${v}`])) })}</script>`;
const versioned = (html) => html
  .replace('<meta charset="utf-8">\n', `<meta charset="utf-8">\n${importMap}\n`)
  .replace(/(href|src)="(\/assets\/(?:css|js|fonts)\/[\w.-]+\.(?:css|js|woff2))"/g, (m, a, u) => (V.has(u) ? `${a}="${u}?v=${V.get(u)}"` : m));

// Inline scripts are allowed by their hash in the Content-Security-Policy (see .htaccess), so every one is collected as it is written.
const inlineHashes = (html) => [...html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(([, attrs]) => !attrs.includes('application/ld+json'))
  .map(([, , body]) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`);
const isStudio = (p) => p.path.startsWith('/design/studio/');
const hashes = { site: new Set(), studio: new Set() };
for (const p of pages) {
  const file = join(out, p.path.endsWith('/') ? `${p.path}index.html` : p.path);
  const html = versioned(layout(p));
  if (!html.includes(importMap)) throw new Error(`No import map in ${p.path}`);
  inlineHashes(html).forEach((h) => hashes[isStudio(p) ? 'studio' : 'site'].add(h));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

// Sitemaps: /sitemap.xml is the index, and it points to one file for pages and one for articles. Each address lists its photos.
// Only articles carry a date, because only they have a real one; a made-up date teaches Google to ignore them all.
const listed = pages.filter((p) => !p.noindex);
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dateOf = (p) => JSON.stringify(p.schema ?? '').match(/"dateModified":"([\d-]+)"/)?.[1];
const photos = (p) => [...new Set([...layout(p).matchAll(/<img[^>]*? srcset="[^"]*?(\/assets\/img\/[\w-]+-1600\.webp)/g)].map((m) => m[1]))];
const entry = (p) => `  <url>\n    <loc>${xml(SITE + p.path)}</loc>\n${dateOf(p) ? `    <lastmod>${dateOf(p)}</lastmod>\n` : ''}${photos(p).map((i) => `    <image:image><image:loc>${SITE}${i}</image:loc></image:image>\n`).join('')}  </url>`;
const isArticle = (p) => p.path.startsWith('/journal/') && p.path !== '/journal/';
const parts = { 'sitemap-pages.xml': listed.filter((p) => !isArticle(p)), 'sitemap-journal.xml': listed.filter(isArticle) };
const head = '<?xml version="1.0" encoding="UTF-8"?>\n', ns = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
for (const [file, list] of Object.entries(parts)) {
  await writeFile(join(out, file), `${head}<urlset ${ns} xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${list.map(entry).join('\n')}\n</urlset>\n`);
}
await writeFile(join(out, 'sitemap.xml'), `${head}<sitemapindex ${ns}>\n${Object.keys(parts).map((f) => `  <sitemap><loc>${SITE}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`);
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// Content-Security-Policy. Pages run only our own scripts, the inline ones by hash, and the Google reviews widget (Elfsight).
// The studio loads typefaces and icons from outside and shows no reviews, so it has its own policy.
const ELFSIGHT = {
  script: 'https://elfsightcdn.com https://universe-static.elfsightcdn.com',
  img: 'https://phosphor.utils.elfsightcdn.com',
  connect: 'https://core.service.elfsight.com https://service-reviews-ultimate.elfsight.com https://universe-static.elfsightcdn.com https://static.elfsight.com',
};
const policy = (list, { script = '', style = '', img = '', font = '', connect = '' }) => [
  "default-src 'self'", `script-src 'self' ${[...list].join(' ')} ${script}`, `style-src 'self' 'unsafe-inline' ${style}`, `img-src 'self' data: blob: ${img}`,
  `font-src 'self' ${font}`, `connect-src 'self' data: ${connect}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].map((d) => d.replace(/\s+/g, ' ').trim()).join('; ');
const CSP_SITE = policy(hashes.site, ELFSIGHT);
const CSP_STUDIO = policy(hashes.studio, { style: 'https://fonts.googleapis.com https://api.fontshare.com', font: 'https://fonts.gstatic.com https://cdn.fontshare.com', connect: 'https://api.iconify.design' });

// Headers: file types, compression, caching (versioned files for a year, pages checked on every visit) and security.
// HSTS starts at five minutes; once the site has run cleanly on https for a week, raise it to max-age=31536000.
const HEADERS = String.raw`
# ---------- File types ----------
<IfModule mod_mime.c>
  AddType image/avif .avif
  AddType image/webp .webp
  AddType font/woff2 .woff2
  AddType application/manifest+json .webmanifest
  AddType text/javascript .js .mjs
  AddCharset utf-8 .html .css .js .mjs .json .webmanifest .svg .txt .xml
</IfModule>

# ---------- No folder listings, and the PHP settings file stays private ----------
<IfModule mod_autoindex.c>
  Options -Indexes
</IfModule>
<IfModule mod_authz_core.c>
  <Files ".user.ini">
    Require all denied
  </Files>
</IfModule>

# ---------- PHP limits for the quote form, on hosts that run PHP inside Apache (the others read .user.ini) ----------
<IfModule mod_php.c>
  php_value upload_max_filesize 10M
  php_value post_max_size 20M
  php_flag display_errors off
</IfModule>
<IfModule mod_php7.c>
  php_value upload_max_filesize 10M
  php_value post_max_size 20M
  php_flag display_errors off
</IfModule>

# ---------- Compression: brotli where the host has it, gzip otherwise ----------
<IfModule mod_filter.c>
  <IfModule mod_brotli.c>
    AddOutputFilterByType BROTLI_COMPRESS text/html text/css text/javascript application/javascript application/json application/ld+json application/manifest+json application/xml text/xml text/plain image/svg+xml image/x-icon image/vnd.microsoft.icon
  </IfModule>
  <IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json application/ld+json application/manifest+json application/xml text/xml text/plain image/svg+xml image/x-icon image/vnd.microsoft.icon
  </IfModule>
</IfModule>

<IfModule mod_headers.c>
  # ---------- Caching ----------
  # Pages and data: check for a new copy on every visit (a small 304 when nothing changed).
  <FilesMatch "\.(html|json|webmanifest|xml|txt)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  # Styles, scripts and fonts: the same, unless the address carries ?v=<content hash> (the If block below).
  <FilesMatch "\.(css|js|mjs|woff2)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  # Pictures: a week, refreshed in the background.
  <FilesMatch "\.(avif|webp|jpe?g|png|gif|svg|ico)$">
    Header set Cache-Control "public, max-age=604800, stale-while-revalidate=86400"
  </FilesMatch>
  # A versioned file (?v=...) never changes under its address, so it keeps for a year.
  <If "%{QUERY_STRING} =~ /(^|&)v=/ && %{REQUEST_URI} =~ m#\.(css|js|mjs|woff2|avif|webp|jpe?g|png|gif|svg|ico)$#">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </If>

  # ---------- Security ----------
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "DENY"
  Header always set Cross-Origin-Opener-Policy "same-origin"
  Header always set Permissions-Policy "accelerometer=(), autoplay=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=(), browsing-topics=()"
  Header always set Strict-Transport-Security "max-age=300" "expr=%{HTTPS} == 'on' || req_novary('X-Forwarded-Proto') == 'https'"
  Header always unset X-Powered-By
  Header unset X-Powered-By
  <FilesMatch "\.html$">
    Header always set Content-Security-Policy "${CSP_SITE}"
  </FilesMatch>
  <If "%{REQUEST_URI} =~ m#^/design/studio/#">
    Header always set Content-Security-Policy "${CSP_STUDIO}"
  </If>
</IfModule>
`;

// Apache rules: index.html opens each folder (the old site's index.htm must not win), old addresses go to their new pages,
// and every other spelling of the domain goes to the one main address. Other hosts need the same rules in their own format.
const OLD = [['index\\.html?', '/'], ['(?:index_files/)?Page388\\.htm', '/services/'], ['(?:index_files/)?Page441\\.htm', '/quote/'], ['(?:index_files/)?Page1344\\.htm', '/'], ['logo-studio/?', '/design/']];
await writeFile(join(out, '.htaccess'), `DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On

# Leave certificate renewal alone
RewriteRule ^\\.well-known/ - [L]

# Old addresses, only when a visitor asks for them
${OLD.map(([from, to]) => `RewriteCond %{THE_REQUEST} \\s/+${from}[\\s?]\nRewriteRule ^ ${SITE}${to} [R=301,L]`).join('\n')}

# One address: https and www
RewriteCond %{HTTP_HOST} ^rozelleembroidery\\.co\\.za$ [NC]
RewriteRule ^ ${SITE}%{REQUEST_URI} [R=301,L,NE]
RewriteCond %{HTTP_HOST} ^www\\.rozelleembroidery\\.co\\.za$ [NC]
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !=https
RewriteRule ^ ${SITE}%{REQUEST_URI} [R=301,L,NE]
</IfModule>
${HEADERS}`);
console.log(`Built ${pages.length} pages into site/`);
