import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jichangjiance.xyz';
const KEY = '7f4a9c2e8b1d4065a3e9f0c2d8b41a7e';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve('dist/sitemap-pages.xml');
const LOG_PATH = path.resolve('docs/bing-crawl-index-log.md');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('dist/sitemap-pages.xml not found. Run `npm run build` first.');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

const dryRun = process.argv.includes('--dry-run');
const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

if (dryRun) {
  console.log('[IndexNow dry-run] Would submit', urlList.length, 'URLs to https://api.indexnow.org/IndexNow');
  console.log(JSON.stringify(payload, null, 2).slice(0, 1200));
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

const now = new Date().toISOString();
const statusLine = `| ${now} | IndexNow 批量提交 | ${urlList.length} URLs | HTTP ${res.status} | 提交成功仅代表接口接收，不代表 Bing 已收录，需在 Bing Webmaster Tools 持续复核 |`;
console.log(statusLine);

if (fs.existsSync(LOG_PATH)) {
  fs.appendFileSync(LOG_PATH, `\n${statusLine}`, 'utf8');
}
