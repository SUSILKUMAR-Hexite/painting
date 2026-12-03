// Zero-dependency server for the Thanjai Gold MVP.
// - Serves the static storefront from /public
// - POST /api/orders, POST /api/enquiries  -> appended to /data/*.json
// - GET  /api/admin/(orders|enquiries)?key=ADMIN_KEY -> list for the admin page
// - PATCH /api/admin/orders/:id?key=ADMIN_KEY  { status } -> update order status

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'changeme';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function readStore(name) {
  const file = path.join(DATA_DIR, name + '.json');
  if (!fs.existsSync(file)) return [];
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return []; }
}
function writeStore(name, rows) {
  const file = path.join(DATA_DIR, name + '.json');
  fs.writeFileSync(file + '.tmp', JSON.stringify(rows, null, 2));
  fs.renameSync(file + '.tmp', file);
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) { reject(new Error('Body too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('Invalid JSON')); }
    });
  });
}

const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);

function validateOrder(b) {
  const c = b.customer || {};
  if (!str(c.name)) return 'Name is required';
  if (!/^[6-9]\d{9}$/.test(str(c.phone).replace(/\D/g, '').slice(-10))) return 'Valid 10-digit mobile number is required';
  if (!/^\d{6}$/.test(str(c.pincode))) return 'Valid 6-digit pincode is required';
  if (!str(c.address)) return 'Address is required';
  if (!Array.isArray(b.items) || b.items.length === 0) return 'Cart is empty';
  return null;
}

async function handleApi(req, res, url) {
  // Public: create order
  if (req.method === 'POST' && url.pathname === '/api/orders') {
    const b = await readBody(req);
    const err = validateOrder(b);
    if (err) return send(res, 400, { error: err });
    const orders = readStore('orders');
    const id = 'TG' + Date.now().toString().slice(-6) + crypto.randomInt(10, 99);
    const order = {
      id,
      createdAt: new Date().toISOString(),
      status: 'new',
      customer: {
        name: str(b.customer.name, 100), phone: str(b.customer.phone, 20), email: str(b.customer.email, 120),
        address: str(b.customer.address, 400), city: str(b.customer.city, 80), pincode: str(b.customer.pincode, 6),
      },
      payment: str(b.payment, 20),
      giftMessage: str(b.giftMessage, 300),
      items: b.items.slice(0, 50).map((i) => ({
        slug: str(i.slug, 80), name: str(i.name, 120), size: str(i.size, 20), frame: str(i.frame, 40),
        giftWrap: !!i.giftWrap, qty: Math.max(1, Math.min(20, parseInt(i.qty, 10) || 1)), unitPrice: Number(i.unitPrice) || 0,
      })),
      total: Number(b.total) || 0,
    };
    orders.push(order);
    writeStore('orders', orders);
    return send(res, 201, { id });
  }

  // Public: create enquiry (custom portrait / corporate / advisor)
  if (req.method === 'POST' && url.pathname === '/api/enquiries') {
    const b = await readBody(req);
    if (!str(b.name) || !str(b.phone)) return send(res, 400, { error: 'Name and phone are required' });
    const rows = readStore('enquiries');
    const row = {
      id: 'EQ' + Date.now().toString().slice(-6),
      createdAt: new Date().toISOString(),
      type: str(b.type, 30), name: str(b.name, 100), phone: str(b.phone, 20), email: str(b.email, 120),
      company: str(b.company, 120), quantity: str(b.quantity, 20), budget: str(b.budget, 40), message: str(b.message, 2000),
    };
    rows.push(row);
    writeStore('enquiries', rows);
    return send(res, 201, { id: row.id });
  }

  // Admin endpoints
  if (url.pathname.startsWith('/api/admin/')) {
    if (url.searchParams.get('key') !== ADMIN_KEY) return send(res, 401, { error: 'Invalid admin key' });
    if (req.method === 'GET' && url.pathname === '/api/admin/orders') return send(res, 200, readStore('orders').reverse());
    if (req.method === 'GET' && url.pathname === '/api/admin/enquiries') return send(res, 200, readStore('enquiries').reverse());
    const m = url.pathname.match(/^\/api\/admin\/orders\/([A-Za-z0-9]+)$/);
    if (req.method === 'PATCH' && m) {
      const b = await readBody(req);
      const allowed = ['new', 'confirmed', 'in-making', 'shipped', 'delivered', 'cancelled'];
      if (!allowed.includes(b.status)) return send(res, 400, { error: 'Invalid status' });
      const orders = readStore('orders');
      const o = orders.find((x) => x.id === m[1]);
      if (!o) return send(res, 404, { error: 'Not found' });
      o.status = b.status;
      writeStore('orders', orders);
      return send(res, 200, o);
    }
  }
  return send(res, 404, { error: 'Not found' });
}

// ---------------------------------------------------------------- SEO / SSR
// Load the shared catalogue + SEO module (the same files the browser uses).
function loadShared() {
  const vm = require('vm');
  const ctx = { console, URLSearchParams };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ['js/data.js', 'js/seo.js']) vm.runInContext(fs.readFileSync(path.join(PUBLIC_DIR, f), 'utf8'), ctx, { filename: f });
  return ctx;
}
let shared = loadShared();
// Reload when data.js / seo.js are edited, so content changes go live without a restart.
for (const f of ['js/data.js', 'js/seo.js']) {
  fs.watchFile(path.join(PUBLIC_DIR, f), { interval: 2000 }, () => {
    try { shared = loadShared(); console.log('Reloaded', f); } catch (e) { console.error('Reload failed:', e.message); }
  });
}

const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');
function originOf(req) {
  if (SITE_URL) return SITE_URL;
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0];
  return `${proto}://${req.headers['x-forwarded-host'] || req.headers.host || 'localhost'}`;
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(self), geolocation=(), microphone=()',
};
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|xml|manifest)|image\/svg)/;

function sendBody(req, res, status, type, body, extra = {}) {
  const headers = { 'Content-Type': type, ...SECURITY_HEADERS, ...extra };
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  if (COMPRESSIBLE.test(type)) {
    headers.Vary = 'Accept-Encoding';
    if (/\bgzip\b/.test(req.headers['accept-encoding'] || '') && buf.length > 1024) {
      buf = zlib.gzipSync(buf);
      headers['Content-Encoding'] = 'gzip';
    }
  }
  headers['Content-Length'] = buf.length;
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : buf);
}

function redirect(res, to) {
  res.writeHead(301, { Location: to, ...SECURITY_HEADERS });
  res.end();
}

function renderPage(req, res, url) {
  const { TGSEO } = shared;
  const route = TGSEO.match(url.pathname);
  const m = TGSEO.meta(route, url.searchParams, originOf(req));
  const tpl = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const html = tpl
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${TGSEO.esc(m.title)}</title>`)
    .replace('<!--SEO_HEAD-->', TGSEO.headTags(m))
    .replace('<!--SSR_BODY-->', TGSEO.body(route, url.searchParams));
  sendBody(req, res, m.status, MIME['.html'], html, { 'Cache-Control': 'no-cache' });
}

const today = () => new Date().toISOString().slice(0, 10);

function sitemap(req) {
  const { TG, TGSEO } = shared;
  const o = originOf(req);
  const x = TGSEO.esc;
  const urls = [
    ['/', '1.0'], ['/shop', '0.9'],
    ...TG.deities.map((d) => [`/shop/${d.slug}`, '0.8']),
    ...TG.products.map((p) => [`/product/${p.slug}`, '0.8', p]),
    ['/learn', '0.6'], ['/faq', '0.6'], ['/wall', '0.6'], ['/custom-portraits', '0.6'], ['/corporate', '0.6'], ['/artisans', '0.5'], ['/verify', '0.4'],
    ...Object.entries(TG.pages).map(([k, pg]) => [k, pg.type === 'article' ? '0.6' : '0.4', null, pg.updated]),
  ];
  const rows = urls.map(([u, pr, p, upd]) => {
    const img = p ? `<image:image><image:loc>${x(o + '/img/og/' + p.slug + '.png')}</image:loc><image:title>${x(p.name)} Tanjore painting</image:title></image:image>` : '';
    return `  <url><loc>${x(o + u)}</loc><lastmod>${upd || today()}</lastmod><priority>${pr}</priority>${img}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`;
}

function robots(req) {
  const rules = ['Allow: /', 'Disallow: /cart', 'Disallow: /checkout', 'Disallow: /order/', 'Disallow: /admin', 'Disallow: /api/'].join('\n');
  // Search, AI/answer-engine and social-preview crawlers are explicitly welcome.
  // A named group overrides "*" for that bot, so the rules are repeated per group.
  const bots = ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'CCBot', 'Amazonbot', 'meta-externalagent',
    'DuckAssistBot', 'facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'Pinterestbot', 'WhatsApp'];
  return bots.map((b) => `User-agent: ${b}\n${rules}`).join('\n\n') + `\n\nSitemap: ${originOf(req)}/sitemap.xml\n`;
}

function llms(req) {
  const { TG, TGSEO } = shared;
  const o = originOf(req);
  const inr = TGSEO.inr;
  const minPrice = Math.min(...TG.products.flatMap((p) => TGSEO.sizesOf(p).map((k) => p.prices[k])));
  return [
    '# Thanjai Gold', '',
    `> ${TG.config.tagline}. Thanjai Gold sells GI-tagged Tanjore (Thanjavur) paintings made by hand by artisan families in Thanjavur, Tamil Nadu, finished in 22K gold foil with Jaipur stones, and ships them insured across India and worldwide.`, '',
    '## Key facts',
    '- Every painting is handmade in Thanjavur over 3 to 6 weeks, using 22K gold foil, chalk-paste relief and Jaipur stones on a wooden board.',
    '- Every painting ships with a signed certificate of authenticity that can be verified by QR code.',
    `- Sizes: 12 × 15 in (pooja shelf), 18 × 24 in (most popular), 24 × 30 in (living room). Prices start at ${inr(minPrice)}.`,
    `- Free insured shipping in wooden crates across India; ready pieces dispatch in ${TG.config.dispatchDays} days. Worldwide shipping on request.`,
    `- Payment: UPI, cards, no-cost EMI (${TG.config.emiMonths} months), PayPal, and cash on delivery up to ${inr(TG.config.codLimit)}.`,
    '- 7-day returns on ready-to-ship pieces; transit damage replaced free.',
    '- Art advisors on WhatsApp, 9am to 9pm daily.', '',
    '## Shop by deity',
    ...TG.deities.map((d) => `- [${d.title}](${o}/shop/${d.slug}): ${d.intro}`), '',
    '## Paintings',
    ...TG.products.map((p) => { const [lo, hi] = TGSEO.priceRange(p); return `- [${p.name}](${o}/product/${p.slug}): ${inr(lo)}${hi > lo ? ' to ' + inr(hi) : ''}. ${p.story}`; }), '',
    '## Guides',
    ...TGSEO.articles().map((a) => `- [${a.title}](${o}${a.path}): ${a.description}`), '',
    '## Policies and help',
    `- [Shipping & packing](${o}/help/shipping)`, `- [Returns](${o}/help/returns)`, `- [FAQ](${o}/faq)`, `- [About](${o}/about)`, `- [Contact](${o}/contact)`, '',
    '## FAQ',
    ...TG.faqs.flatMap((f) => [`### ${f.q}`, f.a, '']),
  ].join('\n');
}

function serveFile(req, res, file, st) {
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const maxAge = /\.(png|jpe?g|webp|svg|ico|mp4)$/.test(ext) ? 604800 : 3600;
  const lastMod = st.mtime.toUTCString();
  if (req.headers['if-modified-since'] === lastMod) { res.writeHead(304, SECURITY_HEADERS); return res.end(); }
  const extra = { 'Cache-Control': `public, max-age=${maxAge}`, 'Last-Modified': lastMod };
  if (ext === '.html') extra['X-Robots-Tag'] = 'noindex'; // admin.html is never indexed
  sendBody(req, res, 200, type, fs.readFileSync(file), extra);
}

function handle(req, res, url) {
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Bad request', 'text/plain'); }
  const txt = (body) => ({ 'Cache-Control': 'public, max-age=3600' });

  if (p === '/robots.txt') return sendBody(req, res, 200, 'text/plain; charset=utf-8', robots(req), txt());
  if (p === '/sitemap.xml') return sendBody(req, res, 200, 'application/xml; charset=utf-8', sitemap(req), txt());
  if (p === '/llms.txt') return sendBody(req, res, 200, 'text/plain; charset=utf-8', llms(req), txt());
  if (p === '/admin') p = '/admin.html';

  // Static files (anything with an extension, except the app shell)
  if (path.extname(p) && p !== '/index.html') {
    const file = path.normalize(path.join(PUBLIC_DIR, p));
    if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, 'Forbidden', 'text/plain');
    let st = null;
    try { st = fs.statSync(file); } catch { /* not found */ }
    if (st && st.isFile()) return serveFile(req, res, file, st);
    return sendBody(req, res, 404, 'text/plain; charset=utf-8', 'Not found');
  }

  // Permanent redirects: legacy paths, trailing slashes, upper case
  const legacy = shared.TGSEO.LEGACY[p];
  if (legacy) return redirect(res, legacy + url.search);
  if (p.length > 1 && p.endsWith('/')) return redirect(res, p.replace(/\/+$/, '') + url.search);
  if (/[A-Z]/.test(p) && !p.startsWith('/order/')) return redirect(res, p.toLowerCase() + url.search);

  renderPage(req, res, url);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex');
      return await handleApi(req, res, url);
    }
    handle(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: 'Server error' });
  }
}).listen(PORT, () => {
  console.log(`Thanjai Gold MVP running at http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin  (key: ${ADMIN_KEY === 'changeme' ? 'changeme - set ADMIN_KEY env var!' : 'from ADMIN_KEY'})`);
  if (!SITE_URL) console.log('Tip: set SITE_URL=https://www.yourdomain.com in production so canonical URLs and the sitemap use your domain.');
});
