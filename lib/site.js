// Shared rendering for the Node server (server.js) and the static build for Vercel (scripts/build.js).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Load the catalogue + SEO module: the same files the browser uses.
function loadShared() {
  const ctx = { console, URLSearchParams };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ['js/data.js', 'js/seo.js']) vm.runInContext(fs.readFileSync(path.join(PUBLIC_DIR, f), 'utf8'), ctx, { filename: f });
  return ctx;
}

function renderHTML(shared, pathname, search, origin) {
  const { TGSEO } = shared;
  const route = TGSEO.match(pathname);
  const q = new URLSearchParams(search || '');
  const m = TGSEO.meta(route, q, origin);
  const tpl = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const html = tpl
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${TGSEO.esc(m.title)}</title>`)
    .replace('<!--SEO_HEAD-->', TGSEO.headTags(m))
    .replace('<!--SSR_BODY-->', TGSEO.body(route, q));
  return { status: m.status, html, route };
}

// Every indexable URL: [path, priority, product?, lastmod?]
function indexableUrls(shared) {
  const { TG } = shared;
  return [
    ['/', '1.0'], ['/shop', '0.9'],
    ...TG.deities.map((d) => [`/shop/${d.slug}`, '0.8']),
    ...TG.products.map((p) => [`/product/${p.slug}`, '0.8', p]),
    ['/learn', '0.6'], ['/faq', '0.6'], ['/wall', '0.6'], ['/custom-portraits', '0.6'], ['/corporate', '0.6'], ['/artisans', '0.5'], ['/verify', '0.4'],
    ...Object.entries(TG.pages).map(([k, pg]) => [k, pg.type === 'article' ? '0.6' : '0.4', null, pg.updated]),
  ];
}

const today = () => new Date().toISOString().slice(0, 10);

function sitemap(shared, o) {
  const x = shared.TGSEO.esc;
  const rows = indexableUrls(shared).map(([u, pr, p, upd]) => {
    const img = p ? `<image:image><image:loc>${x(o + '/img/og/' + p.slug + '.png')}</image:loc><image:title>${x(p.name)} Tanjore painting</image:title></image:image>` : '';
    return `  <url><loc>${x(o + u)}</loc><lastmod>${upd || today()}</lastmod><priority>${pr}</priority>${img}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`;
}

function robots(o) {
  const rules = ['Allow: /', 'Disallow: /cart', 'Disallow: /checkout', 'Disallow: /order/', 'Disallow: /admin', 'Disallow: /api/'].join('\n');
  // Search, AI/answer-engine and social-preview crawlers are explicitly welcome.
  // A named group overrides "*" for that bot, so the rules are repeated per group.
  const bots = ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'CCBot', 'Amazonbot', 'meta-externalagent',
    'DuckAssistBot', 'facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'Pinterestbot', 'WhatsApp'];
  return bots.map((b) => `User-agent: ${b}\n${rules}`).join('\n\n') + `\n\nSitemap: ${o}/sitemap.xml\n`;
}

function llms(shared, o) {
  const { TG, TGSEO } = shared;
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

module.exports = { PUBLIC_DIR, loadShared, renderHTML, indexableUrls, sitemap, robots, llms };
