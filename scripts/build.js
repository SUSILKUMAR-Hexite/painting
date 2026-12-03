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

// ---------------------------------------------------------------- Vercel Build Output API
// Vercel uses .vercel/output as-is, so clean URLs, redirects, rewrites and headers work
// regardless of the project's Root Directory / vercel.json settings in the dashboard.
if (process.env.VERCEL || process.argv.includes('--vercel')) {
  const OUT = path.join(process.cwd(), '.vercel', 'output');
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.cpSync(DIST, path.join(OUT, 'static'), { recursive: true });

  // Serve page.html at /page (clean URLs)
  const overrides = {};
  const html = 'text/html; charset=utf-8';
  for (const p of pages) if (p !== '/') overrides[`${p.slice(1)}.html`] = { path: p.slice(1), contentType: html };
  overrides['admin.html'] = { path: 'admin', contentType: html };

  const legacy = {
    '/index': '/', '/index.html': '/', '/page/shipping': '/help/shipping', '/page/returns': '/help/returns', '/page/contact': '/contact',
    '/page/spot-real': '/learn/how-to-spot-a-real-tanjore-painting', '/page/vastu': '/learn/vastu-placement-guide', '/page/care': '/learn/caring-for-gold-foil',
  };
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const security = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(self), geolocation=(), microphone=()',
  };
  const config = {
    version: 3,
    overrides,
    routes: [
      // Permanent redirects
      ...Object.entries(legacy).map(([from, to]) => ({ src: `^${reEsc(from)}$`, status: 301, headers: { Location: to } })),
      { src: '^/(.+)/$', status: 301, headers: { Location: '/$1' } },                    // trailing slash
      { src: '^/(?!admin\\.html$)(.+)\\.html$', status: 301, headers: { Location: '/$1' } }, // /x.html -> /x
      // Headers
      { src: '^/(.*)$', headers: security, continue: true },
      { src: '^/img/(.*)$', headers: { 'Cache-Control': 'public, max-age=604800' }, continue: true },
      { src: '^/(css|js)/(.*)$', headers: { 'Cache-Control': 'public, max-age=3600' }, continue: true },
      { src: '^/(cart|checkout|admin|order/.*)$', headers: { 'X-Robots-Tag': 'noindex' }, continue: true },
      { handle: 'filesystem' },
      // Order confirmation pages are rendered in the browser
      { src: '^/order/[^/]+$', dest: '/order/confirmation' },
      { handle: 'error' },
      { src: '^/(.*)$', dest: '/404.html', status: 404 },
    ],
  };
  fs.writeFileSync(path.join(OUT, 'config.json'), JSON.stringify(config, null, 2));
  console.log('Wrote Vercel Build Output API -> .vercel/output');
}
