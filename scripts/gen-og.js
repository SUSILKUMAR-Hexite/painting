// Generates 1200×630 social-share (Open Graph) PNGs + a 512×512 logo using headless Chrome.
// Run: node scripts/gen-og.js   (set CHROME_PATH if Chrome/Edge is not found automatically)
// Re-run after changing products or replacing the dummy painting images.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

global.window = {};
require(path.join(__dirname, '..', 'public', 'js', 'data.js'));
const { products, sizes } = window.TG;

const PUBLIC = path.join(__dirname, '..', 'public');
const OUT = path.join(PUBLIC, 'img', 'og');
fs.mkdirSync(OUT, { recursive: true });

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME = CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME) { console.error('Chrome/Edge not found. Set CHROME_PATH.'); process.exit(1); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tg-og-'));
const inr = (n) => '₹' + n.toLocaleString('en-IN');
const fileUrl = (p) => pathToFileURL(path.join(PUBLIC, p)).href;

function shot(name, html, w = 1200, h = 630) {
  const file = path.join(tmp, name + '.html');
  fs.writeFileSync(file, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--virtual-time-budget=2000', `--window-size=${w},${h}`, `--screenshot=${path.join(OUT, name + '.png')}`, pathToFileURL(file).href], { stdio: 'ignore' });
}

const base = `<style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;overflow:hidden;font-family:'Segoe UI',Inter,Roboto,Arial,sans-serif;
    background:radial-gradient(circle at 20% 20%,#922727,#6a1616 70%);color:#fff;display:flex;align-items:center;padding:0 70px;gap:56px}
  .txt{flex:1}
  .kick{color:#E9C46A;letter-spacing:.22em;font-size:20px;font-weight:600;text-transform:uppercase}
  h1{font-family:Georgia,'Times New Roman',serif;font-size:66px;line-height:1.05;margin:22px 0 18px}
  .sub{font-size:28px;color:#f3dccf}
  .row{display:flex;gap:14px;margin-top:34px;flex-wrap:wrap}
  .pill{white-space:nowrap;border:2px solid #E9C46A;color:#E9C46A;border-radius:999px;padding:8px 20px;font-size:22px;font-weight:600}
  .price{background:#E9C46A;color:#231A14;border-radius:999px;padding:8px 22px;font-size:24px;font-weight:700}
  .frame{background:#B8862B;padding:20px;box-shadow:0 24px 50px rgba(0,0,0,.45)}
  .frame img{display:block}
  .brand{position:absolute;left:70px;bottom:34px;font-family:Georgia,serif;font-weight:700;font-size:26px;color:#E9C46A}
</style>`;

for (const p of products) {
  const prices = Object.keys(sizes).filter((k) => p.prices[k] > 0).map((k) => p.prices[k]);
  const img = p.image.endsWith('.svg') || fs.existsSync(path.join(PUBLIC, p.image)) ? fileUrl(p.image) : p.image;
  shot(p.slug, `<!DOCTYPE html><html><head><meta charset="utf-8">${base}</head><body>
    <div class="txt">
      <div class="kick">Handmade in Thanjavur</div>
      <h1>${p.name}</h1>
      <div class="sub">Tanjore painting in 22K gold foil</div>
      <div class="row"><span class="price">From ${inr(Math.min(...prices))}</span><span class="pill">Free insured shipping</span></div>
    </div>
    <div class="frame"><img src="${img}" width="330" height="440"></div>
    <div class="brand">Thanjai Gold</div>
  </body></html>`);
  process.stdout.write('.');
}

// Default (homepage / generic pages)
const picks = [...products].sort((a, b) => a.bestseller - b.bestseller).slice(0, 3);
shot('default', `<!DOCTYPE html><html><head><meta charset="utf-8">${base}
  <style>h1{font-size:54px}.row{flex-wrap:nowrap}.txt{max-width:560px}.trio{display:flex;gap:18px;align-items:flex-end}.trio .frame{padding:12px}.trio .frame:nth-child(2){transform:translateY(-24px)}</style></head><body>
  <div class="txt">
    <div class="kick">Handcrafted in Thanjavur</div>
    <h1>Authentic Tanjore paintings in 22K gold foil</h1>
    <div class="row"><span class="pill">QR certificate</span><span class="pill">Free insured shipping</span></div>
  </div>
  <div class="trio">${picks.map((p) => `<div class="frame"><img src="${fileUrl(p.image)}" width="150" height="200"></div>`).join('')}</div>
  <div class="brand">Thanjai Gold</div>
</body></html>`);

// Logo (512×512) for schema.org logo, apple-touch-icon and manifest
shot('logo', `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0}body{width:512px;height:512px;background:#7B1D1D;display:grid;place-items:center}</style></head><body>
  <svg width="330" height="330" viewBox="0 0 32 32"><path d="M16 3l3.4 8 8.6.8-6.5 5.6 2 8.4L16 21.4 8.5 25.8l2-8.4L4 11.8l8.6-.8z" fill="#E9C46A"/></svg></body></html>`, 512, 512);

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nWrote ${products.length + 2} images to public/img/og/`);
