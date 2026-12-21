import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://jichangjiance.xyz';
const DIST_DIR = path.resolve('dist');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, list);
    } else if (entry.isFile() && entry.name === 'index.html') {
      list.push(full);
    }
  }
  return list;
}

function getLastMod(html) {
  const m = html.match(/<meta\s+name="last-modified"\s+content="([^"]+)"/i);
  if (m && /^\d{4}-\d{2}-\d{2}/.test(m[1])) return m[1];
  return new Date().toISOString().slice(0, 10);
}

const files = walkHtml(DIST_DIR);
const entries = [];

for (const file of files) {
  const relDir = path.relative(DIST_DIR, path.dirname(file)).replace(/\\/g, '/');
  const urlPath = relDir === '' ? '/' : `/${relDir}/`;
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta\s+name="robots"\s+content="noindex/i.test(html)) continue;
  const lastmod = getLastMod(html);
  entries.push({ loc: `${SITE_URL}${urlPath}`, lastmod });
}

entries.sort((a, b) => a.loc.localeCompare(b.loc));

const sitemapPages = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const latestMod = entries.reduce((acc, e) => (e.lastmod > acc ? e.lastmod : acc), '2026-12-21');
const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap-pages.xml</loc>
    <lastmod>${latestMod}</lastmod>
  </sitemap>
</sitemapindex>
`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap-pages.xml'), sitemapPages, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, 'sitemap-index.xml'), sitemapIndex, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapIndex, 'utf8');
console.log(`[postbuild-seo] Generated sitemap-index.xml & sitemap-pages.xml with ${entries.length} URLs (latest lastmod: ${latestMod}).`);
