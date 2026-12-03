// Static build for Vercel (or any static host): pre-renders every page to HTML with full SEO tags.
// Run: node scripts/build.js   -> outputs ./dist
// Site URL: SITE_URL env > Vercel production domain > config.siteUrl in data.js

const fs = require('fs');
const path = require('path');
const { PUBLIC_DIR, loadShared, renderHTML, indexableUrls, sitemap, robots, llms } = require('../lib/site');

// Output goes to ./dist of the directory the build runs in, so it works whether the Vercel
// Root Directory is the repo root or 'public' (outputDirectory 'dist' is relative to it).
const DIST = path.join(process.cwd(), 'dist');
const shared = loadShared();

const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const origin = (process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : shared.TG.config.siteUrl)).replace(/\/+$/, '');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const entry of fs.readdirSync(PUBLIC_DIR)) {
  const src = path.join(PUBLIC_DIR, entry);
  if (path.resolve(src) === DIST) continue; // when building inside public/, skip public/dist itself
  fs.cpSync(src, path.join(DIST, entry), { recursive: true });
}
fs.rmSync(path.join(DIST, 'index.html')); // replaced by the pre-rendered home page below

const write = (rel, content) => {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

// Indexable pages + app-only pages (cart, checkout, order shell) + 404
const pages = [...indexableUrls(shared).map((u) => u[0]), '/cart', '/checkout', '/order/confirmation'];
for (const p of pages) {
  const { html, status } = renderHTML(shared, p, '', origin);
  if (status !== 200) throw new Error(`${p} rendered ${status}`);
  write(p === '/' ? 'index.html' : `${p.slice(1)}.html`, html);
}
write('404.html', renderHTML(shared, '/__not-found__', '', origin).html);
write('sitemap.xml', sitemap(shared, origin));
write('robots.txt', robots(origin));
write('llms.txt', llms(shared, origin));

console.log(`Built ${pages.length + 1} pages + sitemap.xml, robots.txt, llms.txt for ${origin} -> dist/`);
