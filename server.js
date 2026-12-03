// Zero-dependency server for the Thanjai Gold MVP.
// - Serves the static storefront from /public
// - POST /api/orders, POST /api/enquiries  -> appended to /data/*.json
// - GET  /api/admin/(orders|enquiries)?key=ADMIN_KEY -> list for the admin page
// - PATCH /api/admin/orders/:id?key=ADMIN_KEY  { status } -> update order status

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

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

function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  if (p === '/admin') p = '/admin.html';
  const file = path.normalize(path.join(PUBLIC_DIR, p));
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      // SPA fallback
      return fs.createReadStream(path.join(PUBLIC_DIR, 'index.html'))
        .on('open', () => res.writeHead(200, { 'Content-Type': MIME['.html'] }))
        .pipe(res);
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    serveStatic(req, res, url);
  } catch (e) {
    send(res, 400, { error: e.message || 'Bad request' });
  }
}).listen(PORT, () => {
  console.log(`Thanjai Gold MVP running at http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin  (key: ${ADMIN_KEY === 'changeme' ? 'changeme - set ADMIN_KEY env var!' : 'from ADMIN_KEY'})`);
});
