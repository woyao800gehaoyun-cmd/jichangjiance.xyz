import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.isFile() && entry.name === 'index.html') list.push(full);
  }
  return list;
}

const files = walkHtml(DIST_DIR);
const titles = new Map();
const descs = new Map();
const h1s = new Map();
const errors = [];
const stats = [];

for (const file of files) {
  const rel = path.relative(DIST_DIR, path.dirname(file)).replace(/\\/g, '/');
  const route = rel === '' ? '/' : `/${rel}/`;
  const html = fs.readFileSync(file, 'utf8');

  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || '';
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1]?.trim() || '';
  const canonical = (html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1]?.trim() || '';
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  );

  if (!title) errors.push(`${route}: missing <title>`);
  if (!desc) errors.push(`${route}: missing meta description`);
  if (!canonical) errors.push(`${route}: missing canonical`);
  if (h1Matches.length !== 1) errors.push(`${route}: expected 1 H1, found ${h1Matches.length}`);
  if (!html.includes('property="og:title"')) errors.push(`${route}: missing Open Graph`);
  if (!html.includes('application/ld+json')) errors.push(`${route}: missing JSON-LD`);

  if (titles.has(title)) errors.push(`Duplicate title: "${title}" on ${route} and ${titles.get(title)}`);
  else titles.set(title, route);

  if (descs.has(desc)) errors.push(`Duplicate description on ${route} and ${descs.get(desc)}`);
  else descs.set(desc, route);

  if (h1Matches[0]) {
    if (h1s.has(h1Matches[0])) errors.push(`Duplicate H1: "${h1Matches[0]}" on ${route} and ${h1s.get(h1Matches[0])}`);
    else h1s.set(h1Matches[0], route);
  }

  // Check internal links exist in dist/
  const internalLinks = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const link of internalLinks) {
    if (
      link.startsWith('/_astro/') ||
      link === '/favicon.svg' ||
      link === '/og-cover.svg' ||
      link === '/sitemap-index.xml' ||
      link === '/sitemap-pages.xml' ||
      link === '/robots.txt'
    ) {
      continue;
    }
    const target =
      link === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, link.replace(/^\//, ''), 'index.html');
    if (!fs.existsSync(target)) {
      errors.push(`${route}: broken internal link -> ${link}`);
    }
  }

  // Extract main text length (Chinese chars + words)
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const plain = (mainMatch ? mainMatch[1] : html)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, '');

  stats.push({ route, chars: plain.length, h1: h1Matches[0] || '' });
}

console.log(`Audited ${files.length} HTML pages.`);
console.log('\n--- Page Character Counts (non-whitespace in <main>) ---');
for (const s of stats.sort((a, b) => a.route.localeCompare(b.route))) {
  console.log(`${String(s.chars).padStart(6, ' ')} chars | ${s.route}`);
}

const requiredFiles = ['robots.txt', 'sitemap-index.xml', 'sitemap-pages.xml', 'BingSiteAuth.xml', '7f4a9c2e8b1d4065a3e9f0c2d8b41a7e.txt'];
for (const rf of requiredFiles) {
  if (!fs.existsSync(path.join(DIST_DIR, rf))) {
    errors.push(`Missing required Bing SEO file in dist/: ${rf}`);
  }
}

if (errors.length > 0) {
  console.error('\n[SEO AUDIT FAILED]');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
} else {
  console.log('\n[SEO AUDIT PASSED] 0 errors across all pages, unique Title/Description/H1, Canonical, OG, JSON-LD, Sitemap & IndexNow files verified.');
}
