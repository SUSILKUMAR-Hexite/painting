/* Thanjai Gold storefront MVP - hash-routed single page app (no dependencies). */
(() => {
  'use strict';
  const { config: C, sizes: SIZES, frames: FRAMES, deities: DEITIES, occasions: OCC, products: P } = window.TG;

  // ---------------------------------------------------------------- helpers
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const emi = (n) => Math.ceil(n / C.emiMonths);
  const bySlug = (s) => P.find((p) => p.slug === s);
  const deityName = (slug) => (DEITIES.find((d) => d.slug === slug) || {}).name || slug;
  const frameById = (id) => FRAMES.find((f) => f.id === id) || FRAMES[0];
  const availSizes = (p) => Object.keys(SIZES).filter((k) => p.prices[k] > 0);
  const unitPrice = (p, size, frame, gift) => p.prices[size] + frameById(frame).add + (gift ? C.giftWrapPrice : 0);
  const wa = (msg) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full/blocked */ } },
  };
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const fmtDate = (d) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const icon = {
    check: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shield: '<svg width="15" height="15" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    wa: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-4-1.1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    wall: '<svg width="16" height="16" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 20h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  };

  function stockInfo(p, size) {
    const n = p.stock[size] || 0;
    if (n === 0) return { txt: `Made to order · ${p.leadDays} days`, cls: '', ready: false };
    if (n <= 2) return { txt: `Only ${n} left · handmade`, cls: '', ready: true };
    if (p.shipsFast) return { txt: 'Ships in 48 hours', cls: 'ok', ready: true };
    return { txt: 'In stock · ready to ship', cls: 'ok', ready: true };
  }

  function art(p, label = '[Photo]', cls = '', frameSwatch = '', eager = false) {
    const style = `--c:${p.color};${frameSwatch ? `--frame:${frameSwatch};` : ''}`;
    const inner = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)} Tanjore painting in 22K gold foil" width="300" height="400" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>` : `<div class="arch">${esc(label)}</div>`;
    return `<div class="art ${cls}" style="${style}">${inner}</div>`;
  }

  function badgeCls(b) {
    if (/housewarming/i.test(b)) return 'b-housewarming';
    if (/diwali/i.test(b)) return 'b-diwali';
    if (/master/i.test(b)) return 'b-master';
    return '';
  }

  // Price buckets used by filters and the gift finder
  const BUCKETS = {
    u5: { label: 'Under ₹5,000', test: (x) => x < 5000 },
    '5-15': { label: '₹5,000–15,000', test: (x) => x >= 5000 && x <= 15000 },
    '15p': { label: '₹15,000+', test: (x) => x > 15000 },
  };
  // Returns the best size id of p whose price fits the bucket (prefers default size)
  function sizeInBucket(p, bucket) {
    if (!bucket || !BUCKETS[bucket]) return p.defaultSize;
    const order = [p.defaultSize, ...availSizes(p).filter((s) => s !== p.defaultSize)];
    return order.find((s) => p.prices[s] > 0 && BUCKETS[bucket].test(p.prices[s])) || null;
  }

  function card(p, sizeId) {
    const s = sizeId || p.defaultSize;
    const price = p.prices[s];
    const st = stockInfo(p, s);
    const href = `/product/${p.slug}${s === p.defaultSize ? '' : '?size=' + s}`;
    return `<article class="card">
      <a class="card-media" href="${href}" aria-label="${esc(p.name)}">
        ${p.badge ? `<span class="badge ${badgeCls(p.badge)}">${esc(p.badge)}</span>` : ''}
        ${art(p, '[Photo]', 'sm')}
      </a>
      <div class="card-body">
        <h3><a href="${href}">${esc(p.name)}</a></h3>
        <div class="card-meta">${SIZES[s].label} · Teak frame</div>
        <div class="small"><span class="stars dark">★★★★★</span> <span class="muted">[reviews]</span></div>
        <div class="price-row"><span class="price">${inr(price)}</span><span class="emi">or ${inr(emi(price))}/mo EMI</span></div>
        <div class="stock ${st.cls}">${st.txt}</div>
        <div class="spacer"></div>
        <button class="btn btn-primary btn-block" data-add="${p.slug}" data-size="${s}">Add to Cart</button>
      </div>
    </article>`;
  }

  // ---------------------------------------------------------------- cart
  const Cart = {
    items() { return store.get('tg_cart', []); },
    save(items) { store.set('tg_cart', items); updateCartCount(); },
    add({ slug, size, frame = 'teak', gift = false, qty = 1 }) {
      const items = this.items();
      const key = [slug, size, frame, gift ? 1 : 0].join('|');
      const ex = items.find((i) => i.key === key);
      if (ex) ex.qty = Math.min(ex.qty + qty, 20);
      else items.push({ key, slug, size, frame, gift: !!gift, qty });
      this.save(items);
    },
    setQty(key, qty) {
      let items = this.items();
      if (qty <= 0) items = items.filter((i) => i.key !== key);
      else items.forEach((i) => { if (i.key === key) i.qty = Math.min(qty, 20); });
      this.save(items);
    },
    lines() {
      return this.items().map((i) => {
        const p = bySlug(i.slug);
        if (!p || !(p.prices[i.size] > 0)) return null;
        return { ...i, p, unit: unitPrice(p, i.size, i.frame, i.gift) };
      }).filter(Boolean);
    },
    count() { return this.lines().reduce((a, l) => a + l.qty, 0); },
    total() { return this.lines().reduce((a, l) => a + l.unit * l.qty, 0); },
    clear() { this.save([]); },
  };
  function updateCartCount() { $('#cartCount').textContent = Cart.count(); }

  let toastTimer;
  function toast(html) {
    const t = $('#toast');
    t.innerHTML = html;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
  }

  async function postJSON(url, body) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Request failed');
    return j;
  }

  // ---------------------------------------------------------------- shell
  function initShell() {
    $('#announce').innerHTML = `<span>${esc(C.announcement)}</span><span><b>${esc(C.announcement2)}</b></span>`;
    $('#deityMenu').innerHTML = DEITIES.map((d) => `<a href="/shop/${d.slug}">${esc(d.name)}</a>`).join('') + '<a href="/shop"><b>View all</b></a>';
    const SOC = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', pinterest: 'Pinterest', x: 'X' };
    $('#footerSocial').innerHTML = Object.entries(C.social || {}).filter(([, u]) => u).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener me">${SOC[k] || k}</a>`).join('');
    $('#occasionMenu').innerHTML = OCC.map((o) => `<a href="${o.link || '/shop?occasion=' + o.slug}">${esc(o.name)}</a>`).join('');
    $('#year').textContent = new Date().getFullYear();
    $('#waFloat').href = wa('Hello Thanjai Gold, I would like help choosing a Tanjore painting.');
    $('#menuToggle').addEventListener('click', () => $('#mainNav').classList.toggle('open'));
    $('#searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#searchInput').value.trim();
      go('/shop' + (q ? '?q=' + encodeURIComponent(q) : ''));
    });
    // Delegated quick add-to-cart (product cards)
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-add]');
      if (!b) return;
      const p = bySlug(b.dataset.add);
      Cart.add({ slug: p.slug, size: b.dataset.size || p.defaultSize });
      toast(`Added <b>${esc(p.name)}</b> to cart <a href="/cart">View cart →</a>`);
    });
    updateCartCount();
  }

  // ---------------------------------------------------------------- router
  function go(url, replace) {
    const u = new URL(url, location.origin);
    history[replace ? 'replaceState' : 'pushState'](null, '', u.pathname + u.search);
    route();
  }

  function applyHead(m) {
    document.title = m.title;
    $$('[data-seo]', document.head).forEach((el) => el.remove());
    document.head.insertAdjacentHTML('beforeend', TGSEO.headTags(m));
  }

  function route() {
    const path = location.pathname;
    const r = TGSEO.match(path);
    const q = new URLSearchParams(location.search);
    document.body.className = '';
    $('#mainNav').classList.remove('open');
    const routes = {
      home: renderHome,
      shop: () => renderShop(q, r.deity),
      product: () => renderProduct(bySlug(r.slug), q),
      cart: renderCart,
      checkout: renderCheckout,
      order: () => renderOrder(r.id),
      wall: () => renderWall(q),
      'custom-portraits': renderCustom,
      corporate: renderCorporate,
      artisans: renderArtisans,
      verify: () => renderVerify(q),
      page: () => renderPage(r.key),
      learn: renderLearn,
      faq: renderFaq,
    };
    (routes[r.name] || render404)();
    if (location.pathname !== path) return; // the view redirected (e.g. empty checkout -> cart)
    applyHead(TGSEO.meta(r, q, location.origin));
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  // Client-side navigation for internal links (real URLs, crawlable without JS)
  function interceptLinks() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || /^\/(api|admin)/.test(u.pathname) || /\.[a-z0-9]+$/i.test(u.pathname)) return;
      if (u.pathname === location.pathname && u.search === location.search && u.hash) return; // in-page anchor
      e.preventDefault();
      go(u.pathname + u.search);
    });
    window.addEventListener('popstate', route);
  }

  // Old #/ links (bookmarks, shared WhatsApp links) -> real URLs
  function migrateHashUrl() {
    if (!location.hash.startsWith('#/')) return;
    const [p, qs] = location.hash.slice(1).split('?');
    let path = TGSEO.LEGACY[p] || p;
    const q = new URLSearchParams(qs || '');
    if (path === '/shop' && q.get('deity')) { path = '/shop/' + q.get('deity'); q.delete('deity'); }
    const str = q.toString();
    history.replaceState(null, '', path + (str ? '?' + str : ''));
  }

  // ---------------------------------------------------------------- home
  function renderHome() {
    const hero = { ...bySlug('baby-krishna-butter-pot'), name: 'Baby Krishna Tanjore painting' };
    const deities = DEITIES.slice(0, 7);
    app.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="pill">GI-tagged · Handcrafted in Thanjavur</span>
          <h1>Authentic Tanjore paintings, finished in 22K gold foil</h1>
          <p>Every piece is made by hand by a Thanjavur artisan family, signed, and shipped with a certificate of authenticity.</p>
          <div class="hero-ctas">
            <a class="btn btn-gold" href="/shop?sort=bestseller">Shop Bestsellers</a>
            <button class="btn btn-ghost-light" id="toFinder">Find a Gift in 30 Seconds</button>
          </div>
          <div class="small"><span class="stars">★★★★★</span> &nbsp;[Rating] from [number] verified buyers</div>
        </div>
        <div class="hero-art">${art(hero, '[Hero video: slow zoom on gold foil, Krishna painting]', '', '', true)}</div>
      </div>
    </section>

    <section class="trust">
      <div class="container trust-grid">
        ${[['GI-tagged artisans', 'Genuine Thanjavur craft'], ['Certificate + QR', 'Verify the artist & making video'], ['Free insured shipping', 'Wooden-crate packing'], ['7-day easy returns', 'Damage replaced free']]
          .map(([b, s]) => `<div class="trust-item"><span class="tick">${icon.check}</span><div><b>${b}</b><span>${s}</span></div></div>`).join('')}
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head"><h2 class="section-title">Shop by deity</h2><a class="link" href="/shop">View all</a></div>
        <div class="deity-row">
          ${deities.map((d) => `<a class="deity" href="/shop/${d.slug}"><div class="circle"><div style="background:${d.color};overflow:hidden">${d.image ? `<img src="${esc(d.image)}" alt="${esc(d.name)} Tanjore painting" width="200" height="200" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover">` : '[Photo]'}</div></div>${esc(d.name)}</a>`).join('')}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">Bestsellers</h2>
          <div class="chips" id="bsChips">
            <button class="chip active" data-b="">All</button>
            ${Object.entries(BUCKETS).map(([k, v]) => `<button class="chip" data-b="${k}">${v.label}</button>`).join('')}
          </div>
        </div>
        <div class="grid-4" id="bsGrid"></div>
      </div>
    </section>

    <section class="wall-band">
      <div class="container split">
        <div>
          <div class="eyebrow">Try before you buy</div>
          <h2>See it on your own wall before you order</h2>
          <p>Snap a photo of your pooja room or living room. We place the painting at true scale so you know exactly which size fits.</p>
          <a class="btn btn-gold" href="/wall">Try View-on-Wall</a>
        </div>
        <a class="wall-preview" href="/wall" aria-label="Open view on wall">
          ${art(bySlug('vinayaka-lotus-throne'), '')}
          <span class="dim">24 in</span>
          <span class="tag">Your wall · 18×24 in shown</span>
        </a>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head"><h2 class="section-title">Gifts for every occasion</h2></div>
        <div class="occ-grid">
          ${OCC.slice(0, 3).map((o) => `<a class="occ" style="background:${o.color}" href="${o.link || '/shop?occasion=' + o.slug}"><h3>${esc(o.name)}</h3><span>${esc(o.blurb)}</span><b>Shop now →</b></a>`).join('')}
        </div>
        <form class="finder" id="finder">
          <div><h3>Not sure what to pick?</h3><div class="muted small">Answer 3 quick questions and we'll suggest the perfect painting.</div></div>
          <div class="finder-form">
            <label class="f"><span>Occasion</span><select name="occasion">
              <option value="housewarming">Housewarming</option><option value="wedding">Wedding</option><option value="diwali">Diwali</option><option value="">Just because</option></select></label>
            <label class="f"><span>Budget</span><select name="price">
              <option value="u5">Under ₹5,000</option><option value="5-15" selected>₹5,000–15,000</option><option value="15p">₹15,000+</option></select></label>
            <label class="f"><span>For</span><select name="for">
              <option value="parents">Parents</option><option value="couple">A couple</option><option value="corporate">Colleague / client</option><option value="">My own home</option></select></label>
            <button class="btn btn-primary" type="submit">Show my picks</button>
          </div>
        </form>
      </div>
    </section>

    <section class="section learn-band">
      <div class="container split" style="align-items:start">
        <div>
          <div class="eyebrow">Know your art</div>
          <h2 class="section-title" style="margin-bottom:14px">What is a Tanjore painting?</h2>
          <p>${esc(window.TG.faqs[0].a)}</p>
          <ul class="facts">
            <li><b>22K</b><span>genuine gold foil</span></li>
            <li><b>3–6 weeks</b><span>of handwork per piece</span></li>
            <li><b>GI-tagged</b><span>Thanjavur craft</span></li>
            <li><b>QR</b><span>verifiable certificate</span></li>
          </ul>
          <p><a class="link" href="/learn/what-is-tanjore-painting">Read the full guide →</a> &nbsp; <a class="link" href="/learn/tanjore-painting-size-guide">Size guide →</a></p>
        </div>
        <div>
          <h2 class="section-title" style="margin-bottom:14px">Frequently asked questions</h2>
          ${TGSEO.faqHTML(window.TG.faqs.slice(1, 7))}
          <p style="margin-top:14px"><a class="link" href="/faq">See all FAQs →</a></p>
        </div>
      </div>
    </section>

    <section class="section artisan-band">
      <div class="container split" style="align-items:start">
        <div>
          <div class="eyebrow">Meet the hands behind your painting</div>
          <h2 class="section-title" style="margin-bottom:18px">Each piece takes 3–6 weeks of patient handwork</h2>
          <div class="video"><div><div class="play">${icon.play}</div>[Video: artisan applying gold foil, 60 sec]</div></div>
          <p style="margin-top:14px"><a class="link" href="/artisans">Read our artisans' stories →</a></p>
        </div>
        <div>
          <h3 style="font-size:24px;margin-bottom:16px">In our customers' homes</h3>
          ${reviewsHTML()}
        </div>
      </div>
    </section>`;

    const grid = $('#bsGrid');
    const drawBest = (bucket) => {
      const list = [...P].sort((x, y) => x.bestseller - y.bestseller)
        .map((p) => ({ p, s: sizeInBucket(p, bucket) })).filter((x) => x.s).slice(0, 4);
      grid.innerHTML = list.map((x) => card(x.p, x.s)).join('') || '<p class="muted">No pieces in this range yet.</p>';
    };
    drawBest('');
    $('#bsChips').addEventListener('click', (e) => {
      const c = e.target.closest('.chip'); if (!c) return;
      $$('#bsChips .chip').forEach((x) => x.classList.toggle('active', x === c));
      drawBest(c.dataset.b);
    });
    $('#toFinder').addEventListener('click', () => $('#finder').scrollIntoView({ behavior: 'smooth', block: 'center' }));
    $('#finder').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const qs = new URLSearchParams();
      for (const [k, v] of f) if (v) qs.set(k, v);
      qs.set('finder', '1');
      go('/shop?' + qs.toString());
    });
  }

  function reviewsHTML() {
    return window.TG.reviews.map((r) => `<div class="review"><div class="ph">[Customer photo]</div><div>
      <span class="stars dark small">★★★★★</span><p>${esc(r.text)}</p><div class="muted small">${esc(r.who)} · Verified buyer</div></div></div>`).join('');
  }

  // ---------------------------------------------------------------- shop
  const FOR_MAP = { parents: 'parents', couple: 'wedding', corporate: 'corporate' };

  function renderShop(q, deityPath) {
    const f = { q: q.get('q') || '', deity: deityPath || q.get('deity') || '', price: q.get('price') || '', occasion: q.get('occasion') || '', for: q.get('for') || '', sort: q.get('sort') || 'bestseller' };
    const link = (changes) => {
      const n = new URLSearchParams(q);
      n.delete('finder'); n.delete('deity');
      let dz = f.deity;
      Object.entries(changes).forEach(([k, v]) => { if (k === 'deity') dz = v; else if (v) n.set(k, v); else n.delete(k); });
      const s = n.toString();
      return (dz ? '/shop/' + dz : '/shop') + (s ? '?' + s : '');
    };
    const needle = f.q.toLowerCase();
    let list = P.map((p) => ({ p, s: sizeInBucket(p, f.price) })).filter(({ p, s }) => {
      if (!s) return false;
      if (f.deity && p.deity !== f.deity) return false;
      if (f.occasion && !p.occasions.includes(f.occasion)) return false;
      if (f.for && FOR_MAP[f.for] && !p.occasions.includes(FOR_MAP[f.for])) return false;
      if (needle) {
        const hay = [p.name, deityName(p.deity), p.deity, ...p.occasions, p.story].join(' ').toLowerCase();
        if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    // Gift finder: if strict match is empty, relax "for" so the user always gets picks
    let relaxed = false;
    if (q.get('finder') && list.length === 0 && f.for) {
      relaxed = true;
      list = P.map((p) => ({ p, s: sizeInBucket(p, f.price) })).filter(({ p, s }) => s && (!f.occasion || p.occasions.includes(f.occasion)));
    }
    const sorters = {
      bestseller: (a, b) => a.p.bestseller - b.p.bestseller,
      'price-asc': (a, b) => a.p.prices[a.s] - b.p.prices[b.s],
      'price-desc': (a, b) => b.p.prices[b.s] - a.p.prices[a.s],
    };
    list.sort(sorters[f.sort] || sorters.bestseller);

    const occ = OCC.find((o) => o.slug === f.occasion);
    let title = 'All Tanjore paintings';
    if (q.get('finder')) title = 'Our picks for you';
    else if (f.q) title = `Results for “${esc(f.q)}”`;
    else if (f.deity) title = esc((DEITIES.find((d) => d.slug === f.deity) || {}).title || deityName(f.deity) + ' paintings');
    else if (occ) title = `${esc(occ.name)} gifts`;

    app.innerHTML = `
    <div class="container">
      <div class="shop-head">
        <nav class="crumbs" aria-label="Breadcrumb" style="padding:0 0 10px"><a href="/">Home</a> / ${f.deity ? `<a href="/shop">Shop</a> / ${esc(deityName(f.deity))}` : 'Shop'}</nav>
        <h1>${title}</h1>
        <p class="intro">${esc((DEITIES.find((d) => d.slug === f.deity) || {}).intro || 'Handmade Tanjore paintings in 22K gold foil and Jaipur stones, made by artisan families in Thanjavur. Every piece ships insured with a QR certificate of authenticity.')}</p>
        <div class="muted">${list.length} handmade piece${list.length === 1 ? '' : 's'} · every painting ships with a certificate of authenticity${relaxed ? ' · showing close matches' : ''}</div>
      </div>
      <div class="filters">
        <div class="group chips">
          <a class="chip ${!f.deity ? 'active' : ''}" href="${link({ deity: '' })}">All deities</a>
          ${DEITIES.map((d) => `<a class="chip ${f.deity === d.slug ? 'active' : ''}" href="${link({ deity: d.slug })}">${esc(d.name)}</a>`).join('')}
        </div>
        <div class="group">
          <select id="fPrice" aria-label="Budget"><option value="">Any budget</option>${Object.entries(BUCKETS).map(([k, v]) => `<option value="${k}" ${f.price === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
          <select id="fOcc" aria-label="Occasion"><option value="">Any occasion</option>${OCC.map((o) => `<option value="${o.slug}" ${f.occasion === o.slug ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>
          <select id="fSort" aria-label="Sort"><option value="bestseller">Bestselling</option><option value="price-asc" ${f.sort === 'price-asc' ? 'selected' : ''}>Price: low to high</option><option value="price-desc" ${f.sort === 'price-desc' ? 'selected' : ''}>Price: high to low</option></select>
        </div>
      </div>
      ${list.length ? `<div class="grid-4">${list.map((x) => card(x.p, x.s)).join('')}</div>` : `
        <div class="empty"><h3>No paintings match these filters</h3><p>Try a different budget, or ask our art advisor. We also make custom pieces.</p>
        <a class="btn btn-outline" href="/shop">Clear filters</a> <a class="btn btn-wa" style="width:auto" target="_blank" rel="noopener" href="${wa('Hello, I am looking for a Tanjore painting: ' + (f.q || deityName(f.deity) || ''))}">${icon.wa} Ask on WhatsApp</a></div>`}
      ${f.occasion === 'corporate' || f.for === 'corporate' ? `<div class="note-box" style="margin-top:28px"><b>Ordering 10 or more?</b>Get bulk pricing, branded message cards and staggered delivery. <a class="link" href="/corporate">See corporate gifting →</a></div>` : ''}
      <section class="section" style="padding-bottom:0"><h2 class="section-title" style="font-size:24px;margin-bottom:12px">Not sure which painting to choose?</h2>
        <p>Read our <a class="link" href="/learn/tanjore-painting-size-guide">size guide</a>, the <a class="link" href="/learn/vastu-placement-guide">Vastu placement guide</a> or <a class="link" href="/learn/how-to-spot-a-real-tanjore-painting">how to spot a real Tanjore painting</a>, or browse <a class="link" href="/faq">FAQs</a>.</p></section>
      <div style="height:70px"></div>
    </div>`;
    $('#fPrice').addEventListener('change', (e) => go(link({ price: e.target.value })));
    $('#fOcc').addEventListener('change', (e) => go(link({ occasion: e.target.value })));
    $('#fSort').addEventListener('change', (e) => go(link({ sort: e.target.value === 'bestseller' ? '' : e.target.value })));
  }

  // ---------------------------------------------------------------- product
  function deliveryCheck(p, size, pin, total) {
    if (!/^[1-9]\d{5}$/.test(pin)) return { err: 'Please enter a valid 6-digit pincode' };
    if (C.serviceablePinPrefixes && !C.serviceablePinPrefixes.includes(pin[0])) return { err: 'Sorry, we do not deliver to this pincode yet. Message us on WhatsApp.' };
    const make = (p.stock[size] || 0) > 0 ? C.dispatchDays : p.leadDays;
    const transit = C.transitDays + (pin[0] === '6' ? 0 : 2); // Tamil Nadu / Kerala ship faster
    const cod = total <= C.codLimit;
    return { msg: `Free insured delivery by ${fmtDate(addDays(make + transit))} · ${cod ? 'COD available' : 'Prepaid / EMI for this value'}` };
  }

  function renderProduct(p, q) {
    document.body.classList.add('page-product');
    const st = {
      size: availSizes(p).includes(q.get('size')) ? q.get('size') : p.defaultSize,
      frame: 'teak', gift: false, view: 0, tab: 'story',
      pin: store.get('tg_pin', ''),
    };
    const views = ['Front', 'Gold close-up', '3D relief', 'In a room', 'Certificate'];
    const related = P.filter((x) => x !== p).map((x) => ({ x, score: x.occasions.filter((o) => p.occasions.includes(o)).length + (x.deity === p.deity ? 1 : 0) }))
      .sort((a, b) => b.score - a.score || a.x.bestseller - b.x.bestseller).slice(0, 4).map((r) => r.x);

    const draw = () => {
      const price = unitPrice(p, st.size, st.frame, st.gift);
      const sz = SIZES[st.size];
      const sti = stockInfo(p, st.size);
      const fr = frameById(st.frame);
      const del = st.pin ? deliveryCheck(p, st.size, st.pin, price) : null;
      const advisorMsg = `Hello Thanjai Gold, I'm interested in "${p.name}" (${sz.label}, ${fr.name} frame, ${inr(price)}). Can you help me?`;
      const tabBody = {
        story: `<p>${esc(p.story)}</p><p class="muted small">Painted by [Artisan name], Thanjavur. Each painting is unique: small variations in stone placement and gold work are the signature of handwork.</p>`,
        vastu: `<p>${esc(p.vastu)}</p><p class="muted small">Not sure about your wall? Send a photo on WhatsApp and our advisor will suggest the right size and placement. <a class="link" href="/learn/vastu-placement-guide">Read the Vastu guide →</a></p>`,
        specs: `<table class="specs">
          <tr><td>Size (artwork)</td><td>${sz.label}</td></tr>
          <tr><td>Size with frame</td><td>approx. ${sz.w + 4} × ${sz.h + 4} in</td></tr>
          <tr><td>Frame</td><td>${esc(fr.name)}, glass front</td></tr>
          <tr><td>Materials</td><td>22K gold foil, Jaipur semi-precious stones, natural colours on seasoned wooden board with cloth & chalk-paste relief</td></tr>
          <tr><td>Making time</td><td>3–6 weeks of handwork</td></tr>
          <tr><td>Deity</td><td>${esc(deityName(p.deity))}</td></tr>
          <tr><td>Certificate</td><td>Signed certificate of authenticity with QR verification</td></tr></table>`,
        shipping: `<ul><li>Free insured shipping across India in a wooden crate with foam corners.</li><li>Ready pieces dispatch in ${C.dispatchDays} days; made-to-order pieces in ${p.leadDays} days.</li><li>7-day easy returns. Damage in transit is replaced free; record an unboxing video.</li><li>Care: keep away from direct sunlight and moisture; dust the glass with a dry cloth only.</li></ul>`,
      }[st.tab];

      app.innerHTML = `
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/shop/${p.deity}">${esc(deityName(p.deity))}</a> / ${esc(p.name)}</nav>
        <div class="pdp">
          <div class="pdp-gallery">
            <div class="gallery-main">
              ${p.badge ? `<span class="badge ${badgeCls(p.badge)}">${esc(p.badge)}</span>` : ''}
              ${art(p, `[${views[st.view]} photo]`, '', fr.swatch, true)}
              <div class="dots">${views.slice(0, 4).map((_, i) => `<i class="${i === Math.min(st.view, 3) ? 'on' : ''}"></i>`).join('')}</div>
              <a class="wall-btn" href="/wall?p=${p.slug}&size=${st.size}&frame=${st.frame}">${icon.wall} View on my wall</a>
            </div>
            <div class="thumbs">${views.map((v, i) => `<button class="thumb ${i === st.view ? 'active' : ''}" data-view="${i}">${v}</button>`).join('')}</div>
          </div>

          <div class="pdp-info">
            <h1>${esc(p.name)}</h1>
            <div class="rating-line"><span><span class="stars dark">★★★★★</span> [rating] · [n] reviews</span><span class="pdp-desktop-only">By [Artisan name], Thanjavur</span></div>
            <div class="big-price">${inr(price)}<small>incl. all taxes</small></div>
            <div class="emi-line">or ${inr(emi(price))}/month with No-cost EMI</div>
            <div class="incl">Includes 22K gold foil, Jaipur stones, frame &amp; certificate</div>

            <div class="opt-label">Size: <span>${sz.label}</span></div>
            <div class="size-opts">${availSizes(p).map((k) => `<button class="size-opt ${k === st.size ? 'active' : ''}" data-size="${k}"><b>${SIZES[k].label}</b><span class="full-note">${SIZES[k].note}</span><span class="short-note" style="display:none">${SIZES[k].short}</span></button>`).join('')}</div>

            <div class="opt-label">Frame: <span>${esc(fr.name)}</span></div>
            <div class="frame-opts">${FRAMES.map((f) => `<button class="frame-opt ${f.id === st.frame ? 'active' : ''}" data-frame="${f.id}"><i style="background:${f.swatch}"></i>${esc(f.name)}${f.add ? ` <small>+${inr(f.add)}</small>` : ''}</button>`).join('')}</div>

            <label class="check"><input type="checkbox" id="gift" ${st.gift ? 'checked' : ''}><span>Gift wrap + personal message card (<b>+${inr(C.giftWrapPrice)}</b>), price hidden on invoice</span></label>

            <div class="stock pdp-stock ${sti.cls}" style="font-size:13.5px">${sti.ready && (p.stock[st.size] || 0) <= 2 ? `Only ${p.stock[st.size]} left in this size · each piece is handmade` : sti.txt}</div>

            <div class="cta-row pdp-desktop-ctas">
              <button class="btn btn-outline" id="addCart">Add to Cart</button>
              <button class="btn btn-primary" id="buyNow">Buy Now</button>
            </div>

            <div class="box">
              <form class="pin-row" id="pinForm">
                <label for="pin">Check delivery</label>
                <input type="text" id="pin" inputmode="numeric" maxlength="6" placeholder="Enter pincode" value="${esc(st.pin)}">
                <button class="btn btn-dark" style="padding:10px 16px">Check</button>
              </form>
              ${del ? `<div class="pin-result ${del.err ? 'err' : ''}">${esc(del.err || del.msg)}</div>` : '<div class="pin-result muted" style="font-weight:400;color:var(--muted)">Enter your pincode to see the delivery date</div>'}
            </div>

            <div class="trust-pills">
              <div>${icon.shield} Certificate + QR verification</div>
              <div>${icon.shield} Wooden-crate insured packing</div>
              <div>${icon.shield} 7-day returns, damage replaced</div>
              <div>${icon.shield} Secure UPI, cards &amp; COD</div>
            </div>
            <a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(advisorMsg)}">${icon.wa} Ask our art advisor on WhatsApp</a>
            ${shareHTML(p)}
          </div>
        </div>
      </div>

      <section class="tabs-wrap">
        <div class="container">
          <div class="tabs" role="tablist">
            ${[['story', 'The story'], ['vastu', 'Vastu placement'], ['specs', 'Specifications'], ['shipping', 'Shipping & care']].map(([k, l]) => `<button class="tab ${st.tab === k ? 'active' : ''}" data-tab="${k}" role="tab">${l}</button>`).join('')}
          </div>
          <div class="tab-grid">
            <div>${tabBody}</div>
            <div class="note-box"><b>Authenticity you can check</b>Scan the QR on your certificate to see your artisan's profile and the making video of your exact piece. <a class="link" href="/verify">Verify a certificate →</a></div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-bottom:0">
        <div class="container">
          <div class="section-head"><h2 class="section-title">Questions about this painting</h2></div>
          ${TGSEO.faqHTML(TGSEO.productFaqs(p), 1)}
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head"><h2 class="section-title">Customer reviews</h2></div>
          <div class="grid-3">${window.TG.reviews.map((r) => `<div class="review" style="margin:0"><div><span class="stars dark small">★★★★★</span><p>${esc(r.text)}</p><div class="muted small">${esc(r.who)} · Verified buyer</div></div></div>`).join('')}</div>
        </div>
      </section>

      <section class="section" style="padding-top:0">
        <div class="container">
          <div class="section-head"><h2 class="section-title">Pairs beautifully with</h2></div>
          <div class="grid-4">${related.map((x) => card(x)).join('')}</div>
        </div>
      </section>

      <div class="sticky-buy">
        <button class="btn btn-outline" id="addCartM">Add to Cart</button>
        <button class="btn btn-primary" id="buyNowM">Buy Now · ${inr(price)}</button>
      </div>`;

      // events
      $$('[data-view]').forEach((b) => b.addEventListener('click', () => { st.view = +b.dataset.view; draw(); }));
      $$('.size-opt').forEach((b) => b.addEventListener('click', () => { st.size = b.dataset.size; draw(); }));
      $$('.frame-opt').forEach((b) => b.addEventListener('click', () => { st.frame = b.dataset.frame; draw(); }));
      $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { st.tab = b.dataset.tab; draw(); }));
      const cp = $('[data-copy]');
      if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.origin + '/product/' + p.slug); toast('Link copied'); } catch { toast('Copy failed'); } });
      $('#gift').addEventListener('change', (e) => { st.gift = e.target.checked; draw(); });
      $('#pinForm').addEventListener('submit', (e) => {
        e.preventDefault();
        st.pin = $('#pin').value.trim();
        store.set('tg_pin', st.pin);
        draw();
      });
      const add = (go) => {
        Cart.add({ slug: p.slug, size: st.size, frame: st.frame, gift: st.gift });
        if (go) go('/checkout');
        else toast(`Added <b>${esc(p.name)}</b> (${sz.label}) <a href="/cart">View cart →</a>`);
      };
      $('#addCart').addEventListener('click', () => add(false));
      $('#addCartM').addEventListener('click', () => add(false));
      $('#buyNow').addEventListener('click', () => add(true));
      $('#buyNowM').addEventListener('click', () => add(true));
      // swipe on mobile gallery to change view
      let sx = null;
      const g = $('.gallery-main');
      g.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      g.addEventListener('touchend', (e) => {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx; sx = null;
        if (Math.abs(dx) > 40) { st.view = (st.view + (dx < 0 ? 1 : 3)) % 4; draw(); }
      });
    };
    draw();
  }

  function shareHTML(p) {
    const url = encodeURIComponent(location.origin + '/product/' + p.slug);
    const text = encodeURIComponent(p.name + ' Tanjore painting in 22K gold foil');
    const img = encodeURIComponent(location.origin + '/img/og/' + p.slug + '.png');
    return `<div class="share"><span>Share:</span>
      <a href="https://wa.me/?text=${text}%20${url}" target="_blank" rel="noopener nofollow">WhatsApp</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${url}" target="_blank" rel="noopener nofollow">Facebook</a>
      <a href="https://pinterest.com/pin/create/button/?url=${url}&media=${img}&description=${text}" target="_blank" rel="noopener nofollow">Pinterest</a>
      <a href="https://twitter.com/intent/tweet?url=${url}&text=${text}" target="_blank" rel="noopener nofollow">X</a>
      <button type="button" data-copy>Copy link</button></div>`;
  }

  // ---------------------------------------------------------------- cart
  function lineHTML(l) {
    return `<div class="line">
      <a href="/product/${l.p.slug}?size=${l.size}">${art(l.p, '', 'sm', frameById(l.frame).swatch)}</a>
      <div>
        <h3><a href="/product/${l.p.slug}?size=${l.size}">${esc(l.p.name)}</a></h3>
        <div class="card-meta">${SIZES[l.size].label} · ${esc(frameById(l.frame).name)} frame${l.gift ? ' · Gift wrapped' : ''}</div>
        <div class="stock ${stockInfo(l.p, l.size).cls}">${stockInfo(l.p, l.size).txt}</div>
        <div><span class="qty"><button data-dec="${l.key}" aria-label="Decrease">−</button><span>${l.qty}</span><button data-inc="${l.key}" aria-label="Increase">+</button></span><button class="remove" data-rm="${l.key}">Remove</button></div>
      </div>
      <div class="price" style="font-size:17px">${inr(l.unit * l.qty)}</div>
    </div>`;
  }

  function summaryHTML(cta) {
    const total = Cart.total();
    return `<div class="summary">
      <h3>Order summary</h3>
      <div class="sum-row"><span>Subtotal (${Cart.count()} item${Cart.count() === 1 ? '' : 's'})</span><span>${inr(total)}</span></div>
      <div class="sum-row"><span>Insured shipping</span><span style="color:var(--green);font-weight:600">FREE</span></div>
      <div class="sum-row total"><span>Total</span><span>${inr(total)}</span></div>
      <div class="emi-line small" style="margin:6px 0 14px">or ${inr(emi(total))}/month with No-cost EMI</div>
      ${cta}
      <div class="trust-pills" style="grid-template-columns:1fr">
        <div>${icon.shield} Certificate + QR verification</div>
        <div>${icon.shield} 7-day returns, damage replaced free</div>
      </div>
    </div>`;
  }

  function renderCart() {
    const lines = Cart.lines();
    if (!lines.length) {
      app.innerHTML = `<div class="container page"><div class="empty"><h1>Your cart is empty</h1><p>Every painting is handmade by a Thanjavur artisan family.</p><a class="btn btn-primary" href="/shop?sort=bestseller">Shop bestsellers</a></div></div>`;
      return;
    }
    app.innerHTML = `<div class="container page">
      <h1>Your cart</h1>
      <div class="cart-grid">
        <div>${lines.map(lineHTML).join('')}
          <p style="margin-top:18px"><a class="link" href="/shop">← Continue shopping</a></p></div>
        ${summaryHTML('<a class="btn btn-primary btn-block" href="/checkout">Proceed to checkout</a>')}
      </div></div>`;
    app.addEventListener('click', cartQtyHandler);
  }
  function cartQtyHandler(e) {
    const t = e.target;
    const lines = Cart.items();
    const find = (k) => lines.find((l) => l.key === k);
    if (t.dataset.inc) Cart.setQty(t.dataset.inc, find(t.dataset.inc).qty + 1);
    else if (t.dataset.dec) Cart.setQty(t.dataset.dec, find(t.dataset.dec).qty - 1);
    else if (t.dataset.rm) Cart.setQty(t.dataset.rm, 0);
    else return;
    app.removeEventListener('click', cartQtyHandler);
    renderCart();
  }

  // ---------------------------------------------------------------- checkout
  function renderCheckout() {
    const lines = Cart.lines();
    if (!lines.length) { go('/cart', true); return; }
    const total = Cart.total();
    const saved = store.get('tg_customer', {});
    const codOk = total <= C.codLimit;
    const hasGift = lines.some((l) => l.gift);
    app.innerHTML = `<div class="container page">
      <h1>Checkout</h1>
      <form class="cart-grid" id="co" novalidate>
        <div>
          <div class="form-section">
            <h3>Delivery details</h3>
            <div class="form-grid">
              <label class="f"><span>Full name *</span><input type="text" name="name" required value="${esc(saved.name)}" autocomplete="name"></label>
              <label class="f"><span>Mobile (WhatsApp) *</span><input type="tel" name="phone" required inputmode="numeric" maxlength="14" value="${esc(saved.phone)}" autocomplete="tel" placeholder="10-digit mobile"></label>
              <label class="f full"><span>Email (for invoice)</span><input type="email" name="email" value="${esc(saved.email)}" autocomplete="email"></label>
              <label class="f full"><span>Address *</span><textarea name="address" required autocomplete="street-address" rows="3">${esc(saved.address)}</textarea></label>
              <label class="f"><span>City *</span><input type="text" name="city" required value="${esc(saved.city)}" autocomplete="address-level2"></label>
              <label class="f"><span>Pincode *</span><input type="text" name="pincode" required inputmode="numeric" maxlength="6" value="${esc(saved.pincode || store.get('tg_pin', ''))}" autocomplete="postal-code"></label>
              ${hasGift ? `<label class="f full"><span>Gift message card</span><textarea name="giftMessage" rows="2" maxlength="300" placeholder="Wishing you a blessed Griha Pravesh…"></textarea></label>` : ''}
            </div>
          </div>
          <div class="form-section">
            <h3>Payment</h3>
            <div class="pay-opts">
              <label class="pay-opt"><input type="radio" name="payment" value="upi" checked><div>UPI<small>GPay, PhonePe, Paytm, any UPI app</small></div></label>
              <label class="pay-opt"><input type="radio" name="payment" value="card"><div>Credit / Debit card<small>Visa, Mastercard, RuPay</small></div></label>
              <label class="pay-opt"><input type="radio" name="payment" value="emi"><div>No-cost EMI · ${inr(emi(total))}/month<small>${C.emiMonths} months on major credit cards</small></div></label>
              <label class="pay-opt ${codOk ? '' : 'disabled'}"><input type="radio" name="payment" value="cod" ${codOk ? '' : 'disabled'}><div>Cash on delivery<small>${codOk ? 'Pay when your painting arrives' : `Available for orders up to ${inr(C.codLimit)}`}</small></div></label>
              <label class="pay-opt"><input type="radio" name="payment" value="paypal"><div>PayPal<small>For international orders</small></div></label>
            </div>
            <p class="muted small" style="margin:12px 0 0">After you place the order, our team confirms it on WhatsApp and sends a secure payment link (not needed for COD).</p>
          </div>
        </div>
        <div>
          <div class="form-section">
            <h3>Your order</h3>
            ${lines.map((l) => `<div class="sum-row"><span>${esc(l.p.name)} <span class="muted">× ${l.qty}<br><small>${SIZES[l.size].label} · ${esc(frameById(l.frame).name)}${l.gift ? ' · gift' : ''}</small></span></span><span>${inr(l.unit * l.qty)}</span></div>`).join('')}
          </div>
          ${summaryHTML('<button class="btn btn-primary btn-block" type="submit" id="placeBtn">Place order</button><div class="error" id="coErr"></div>')}
        </div>
      </form></div>`;

    $('#co').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const phone = (fd.phone || '').replace(/\D/g, '').slice(-10);
      const err = !fd.name.trim() ? 'Please enter your name'
        : !/^[6-9]\d{9}$/.test(phone) ? 'Please enter a valid 10-digit mobile number'
        : !fd.address.trim() ? 'Please enter your address'
        : !fd.city.trim() ? 'Please enter your city'
        : !/^[1-9]\d{5}$/.test(fd.pincode) ? 'Please enter a valid 6-digit pincode' : '';
      if (err) { $('#coErr').textContent = err; return; }
      const customer = { name: fd.name.trim(), phone, email: fd.email, address: fd.address.trim(), city: fd.city.trim(), pincode: fd.pincode };
      store.set('tg_customer', customer);
      const order = {
        customer, payment: fd.payment, giftMessage: fd.giftMessage || '', total,
        items: lines.map((l) => ({ slug: l.slug, name: l.p.name, size: SIZES[l.size].label, frame: frameById(l.frame).name, giftWrap: l.gift, qty: l.qty, unitPrice: l.unit })),
      };
      const btn = $('#placeBtn');
      btn.disabled = true; btn.textContent = 'Placing order…';
      let id;
      try {
        id = (await postJSON('/api/orders', order)).id;
      } catch (ex) {
        if (/required|valid|empty/i.test(ex.message)) { $('#coErr').textContent = ex.message; btn.disabled = false; btn.textContent = 'Place order'; return; }
        id = 'TG' + Date.now().toString().slice(-8); // offline fallback (no server)
        order.offline = true;
      }
      const orders = store.get('tg_orders', {});
      orders[id] = { ...order, id, createdAt: new Date().toISOString() };
      store.set('tg_orders', orders);
      Cart.clear();
      go('/order/' + id);
    });
  }

  function renderOrder(id) {
    const o = store.get('tg_orders', {})[id];
    if (!o) { render404(); return; }
    const payNames = { upi: 'UPI', card: 'Card', emi: 'No-cost EMI', cod: 'Cash on delivery', paypal: 'PayPal' };
    const msg = `Hello Thanjai Gold, I just placed order ${o.id}:\n${o.items.map((i) => `• ${i.name} (${i.size}, ${i.frame}) × ${i.qty}`).join('\n')}\nTotal: ${inr(o.total)} · Payment: ${payNames[o.payment]}\nName: ${o.customer.name}, ${o.customer.city} ${o.customer.pincode}`;
    app.innerHTML = `<div class="container page"><div class="success-box">
      <div class="tick">${icon.check}</div>
      <h1>Thank you, ${esc(o.customer.name.split(' ')[0])}!</h1>
      <p>Your order <b>${esc(o.id)}</b> has been received.</p>
      <div style="text-align:left;margin:22px 0" class="form-section">
        ${o.items.map((i) => `<div class="sum-row"><span>${esc(i.name)} <span class="muted">× ${i.qty} · ${esc(i.size)}</span></span><span>${inr(i.unitPrice * i.qty)}</span></div>`).join('')}
        <div class="sum-row total"><span>Total</span><span>${inr(o.total)}</span></div>
        <div class="muted small">Payment: ${payNames[o.payment] || esc(o.payment)} · Delivering to ${esc(o.customer.city)} ${esc(o.customer.pincode)}</div>
      </div>
      <p class="muted">${o.payment === 'cod' ? 'Our team will call or WhatsApp you to confirm before dispatch.' : 'Our team will WhatsApp you a secure payment link to confirm your order, usually within 2 working hours.'}</p>
      <a class="btn btn-wa" style="width:auto" target="_blank" rel="noopener" href="${wa(msg)}">${icon.wa} Confirm on WhatsApp now</a>
      <p style="margin-top:18px"><a class="link" href="/">Back to home</a></p>
      ${o.offline ? '<p class="error">Note: the order server was not reachable, so this order is saved only in this browser. Please confirm it on WhatsApp.</p>' : ''}
    </div></div>`;
  }

  // ---------------------------------------------------------------- view on wall
  let wallBg = null; // data URL of the uploaded wall photo (kept in memory for this session)
  function renderWall(q) {
    const p0 = bySlug(q.get('p')) || P[0];
    const st = {
      slug: p0.slug,
      size: availSizes(p0).includes(q.get('size')) ? q.get('size') : p0.defaultSize,
      frame: FRAMES.some((f) => f.id === q.get('frame')) ? q.get('frame') : 'teak',
      wallIn: 84, x: 0.5, y: 0.36,
    };
    app.innerHTML = `<div class="container page">
      <nav class="crumbs" aria-label="Breadcrumb" style="padding-top:0"><a href="/">Home</a> / View on my wall</nav>
      <h1>See a Tanjore painting on your own wall</h1>
      <p class="muted" style="max-width:640px">Upload a photo of your wall, tell us roughly how wide the visible wall is, and drag the painting where you want it. It is drawn at true scale.</p>
      <div class="wall-tool">
        <div class="stage" id="stage">
          <div class="art" id="wallArt"><img id="wallImg" alt="" draggable="false"></div>
          <span class="dimtag" id="dimW"></span><span class="dimtag" id="dimH"></span>
          <span class="tag" id="wallTag"></span>
        </div>
        <div class="controls">
          <label class="upload">📷 <b>Upload a photo of your wall</b><br><span class="muted small">Stand straight in front of the wall · JPG or PNG</span><input type="file" id="wallFile" accept="image/*" capture="environment"></label>
          <label class="f"><span>Painting</span><select id="wP">${P.map((p) => `<option value="${p.slug}" ${p.slug === st.slug ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
          <label class="f"><span>Size</span><select id="wS"></select></label>
          <label class="f"><span>Frame</span><select id="wF">${FRAMES.map((f) => `<option value="${f.id}" ${f.id === st.frame ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
          <label class="f"><span>Visible wall width: <b id="wallInLbl"></b></span><input type="range" id="wW" min="36" max="180" step="2" value="${st.wallIn}"></label>
          <p class="muted small" style="margin:0">Tip: a standard door is about 36 in wide, a switchboard about 4 in. Adjust the width until those look right next to the painting.</p>
          <div id="wallPrice"></div>
          <a class="btn btn-primary" id="wallBuy">See this painting</a>
          <a class="btn btn-wa" target="_blank" rel="noopener" href="${wa('Hello, I would like help choosing the right painting size for my wall. I will share a photo.')}">${icon.wa} Send wall photo to an advisor</a>
        </div>
      </div></div>`;

    const stage = $('#stage'), el = $('#wallArt');
    const layout = () => {
      const p = bySlug(st.slug), sz = SIZES[st.size];
      const W = stage.clientWidth, H = stage.clientHeight;
      const ppi = W / st.wallIn;
      const fw = (sz.w + 4) * ppi, fh = (sz.h + 4) * ppi; // +2 in frame each side
      const left = Math.max(0, Math.min(W - fw, st.x * W - fw / 2));
      const top = Math.max(0, Math.min(H - fh, st.y * H - fh / 2));
      Object.assign(el.style, { width: fw + 'px', height: fh + 'px', left: left + 'px', top: top + 'px', background: frameById(st.frame).swatch });
      const wi = $('#wallImg'); if (wi.getAttribute('src') !== p.image) wi.src = p.image;
      Object.assign($('#dimW').style, { left: left + fw / 2 - 18 + 'px', top: Math.max(0, top - 22) + 'px' });
      $('#dimW').textContent = `${sz.w + 4} in`;
      Object.assign($('#dimH').style, { left: Math.min(W - 46, left + fw + 6) + 'px', top: top + fh / 2 - 9 + 'px' });
      $('#dimH').textContent = `${sz.h + 4} in`;
      $('#wallTag').textContent = `${wallBg ? 'Your wall' : 'Sample wall'} · ${sz.label} shown`;
      stage.style.backgroundImage = wallBg ? `url(${wallBg})` : '';
      $('#wallInLbl').textContent = `${st.wallIn} in (${(st.wallIn / 12).toFixed(1)} ft)`;
      const price = unitPrice(p, st.size, st.frame, false);
      $('#wallPrice').innerHTML = `<div class="price">${inr(price)}</div><div class="emi">or ${inr(emi(price))}/mo EMI · ${stockInfo(p, st.size).txt}</div>`;
      $('#wallBuy').href = `/product/${p.slug}?size=${st.size}`;
    };
    const fillSizes = () => {
      const p = bySlug(st.slug);
      if (!availSizes(p).includes(st.size)) st.size = p.defaultSize;
      $('#wS').innerHTML = availSizes(p).map((k) => `<option value="${k}" ${k === st.size ? 'selected' : ''}>${SIZES[k].label} · ${SIZES[k].note}</option>`).join('');
    };
    fillSizes(); layout();

    $('#wP').addEventListener('change', (e) => { st.slug = e.target.value; fillSizes(); layout(); });
    $('#wS').addEventListener('change', (e) => { st.size = e.target.value; layout(); });
    $('#wF').addEventListener('change', (e) => { st.frame = e.target.value; layout(); });
    $('#wW').addEventListener('input', (e) => { st.wallIn = +e.target.value; layout(); });
    $('#wallFile').addEventListener('change', (e) => {
      const file = e.target.files[0]; if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => { stage.style.aspectRatio = `${img.width} / ${img.height}`; wallBg = r.result; layout(); };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
    let drag = null;
    el.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = stage.getBoundingClientRect();
      st.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      st.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      layout();
    });
    el.addEventListener('pointerup', () => { drag = null; });
    const onResize = () => { if (document.body.contains(stage)) layout(); else window.removeEventListener('resize', onResize); };
    window.addEventListener('resize', onResize);
  }

  // ---------------------------------------------------------------- enquiry pages
  function enquiryForm(type, extra = '') {
    return `<form class="form-section" id="enq" novalidate>
      <div class="form-grid">
        <label class="f"><span>Your name *</span><input type="text" name="name" required></label>
        <label class="f"><span>Mobile (WhatsApp) *</span><input type="tel" name="phone" required inputmode="numeric"></label>
        <label class="f full"><span>Email</span><input type="email" name="email"></label>
        ${extra}
        <label class="f full"><span>Tell us what you have in mind</span><textarea name="message" rows="4"></textarea></label>
      </div>
      <input type="hidden" name="type" value="${type}">
      <div style="margin-top:16px"><button class="btn btn-primary" type="submit">Send enquiry</button></div>
      <div class="error" id="enqErr"></div>
    </form>`;
  }
  function bindEnquiry(label) {
    $('#enq').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      if (!fd.name.trim() || fd.phone.replace(/\D/g, '').length < 10) { $('#enqErr').textContent = 'Please enter your name and a valid mobile number.'; return; }
      const msg = `Hello Thanjai Gold, ${label} enquiry from ${fd.name}${fd.company ? ' (' + fd.company + ')' : ''}.${fd.quantity ? ' Quantity: ' + fd.quantity + '.' : ''}${fd.budget ? ' Budget: ' + fd.budget + '.' : ''} ${fd.message || ''}`;
      let saved = true;
      try { await postJSON('/api/enquiries', fd); } catch { saved = false; }
      e.target.outerHTML = `<div class="form-section"><h3>Thank you, ${esc(fd.name.split(' ')[0])}!</h3>
        <p>${saved ? 'We have received your enquiry and will reply on WhatsApp within one working day.' : 'Please send your enquiry to us on WhatsApp so we can reply quickly.'}</p>
        <a class="btn btn-wa" style="width:auto" target="_blank" rel="noopener" href="${wa(msg)}">${icon.wa} ${saved ? 'Chat with us now' : 'Send on WhatsApp'}</a></div>`;
    });
  }

  function renderCustom() {
    app.innerHTML = `<div class="container page"><div class="split" style="align-items:start">
      <div class="prose">
        <div class="eyebrow">Made just for you</div>
        <h1>Custom Tanjore portraits from your photo</h1>
        <p>Turn a family photo, a wedding portrait or a beloved family deity into a hand-painted Tanjore heirloom, finished in 22K gold foil.</p>
        <h2>How it works</h2>
        <ol><li>Share your photo and preferred size on WhatsApp or the form.</li><li>Our artisan sends a pencil sketch for your approval within 5 days.</li><li>The painting is made by hand in 4–6 weeks, with progress photos.</li><li>Shipped insured in a wooden crate with a certificate.</li></ol>
        <p class="muted">Custom portraits start at [₹X] for 12 × 15 in. 50% advance, balance before dispatch.</p>
      </div>
      <div>${enquiryForm('custom-portrait', `<label class="f"><span>Preferred size</span><select name="budget"><option>12 × 15 in</option><option selected>18 × 24 in</option><option>24 × 30 in</option><option>Larger / not sure</option></select></label><label class="f"><span>Needed by</span><input type="text" name="quantity" placeholder="e.g. 15 Jan"></label>`)}</div>
    </div></div>`;
    bindEnquiry('Custom portrait');
  }

  function renderCorporate() {
    app.innerHTML = `<div class="container page"><div class="split" style="align-items:start">
      <div class="prose">
        <div class="eyebrow">Corporate Diwali &amp; events</div>
        <h1>Corporate Diwali gifts: authentic Tanjore paintings</h1>
        <p class="lead"><b>Gifts your clients will hang, not store.</b></p>
        <p>Authentic Tanjore paintings for Diwali, Pongal, client milestones and employee awards, with branded message cards and staggered delivery to multiple addresses.</p>
        <table class="tiers"><tr><th>Quantity</th><th>Bulk discount</th></tr>
          <tr><td>10–24 pieces</td><td>8% off</td></tr><tr><td>25–49 pieces</td><td>12% off</td></tr><tr><td>50+ pieces</td><td>15% off + free branding</td></tr></table>
        <p class="muted small">GST invoice provided. Popular corporate picks: ${P.filter((p) => p.occasions.includes('corporate')).map((p) => `<a href="/product/${p.slug}">${esc(p.name)}</a>`).join(', ')}.</p>
      </div>
      <div>${enquiryForm('corporate', `<label class="f"><span>Company</span><input type="text" name="company"></label><label class="f"><span>Quantity</span><input type="number" name="quantity" min="10" placeholder="10+"></label><label class="f full"><span>Budget per piece</span><select name="budget"><option>Under ₹5,000</option><option selected>₹5,000–15,000</option><option>₹15,000+</option></select></label>`)}</div>
    </div></div>`;
    bindEnquiry('Corporate gifting');
  }

  function renderArtisans() {
    const A = window.TG.artisans;
    app.innerHTML = `<div class="container page">
      <div class="eyebrow">Meet the hands behind your painting</div>
      <h1>Our Thanjavur artisan families</h1>
      <p class="muted" style="max-width:680px">Every Thanjai Gold painting is made by a GI-registered artisan family in Thanjavur. Each piece takes 3–6 weeks: board preparation, chalk-paste relief, gold-foil work, stone setting and painting.</p>
      <div class="video" style="margin:24px 0 36px;max-width:820px"><div><div class="play">${icon.play}</div>[Video: artisan applying gold foil, 60 sec]</div></div>
      <div class="grid-3">${A.map((a) => `<div class="artisan-card"><div class="ph">[Artisan photo]</div><div class="body"><h3>${esc(a.name)}</h3><div class="muted small">${esc(a.family)} family · ${esc(a.years)} · ${esc(a.specialty)}</div><p style="margin-top:8px">${esc(a.story)}</p></div></div>`).join('')}</div>
    </div>`;
  }

  function renderVerify(q) {
    const code = (q.get('code') || '').trim().toUpperCase();
    const cert = code && window.TG.certificates.find((c) => c.code === code);
    const p = cert && bySlug(cert.product);
    app.innerHTML = `<div class="container page" style="max-width:760px">
      <h1>Verify your Tanjore painting certificate</h1>
      <p class="muted">Every Thanjai Gold painting comes with a signed certificate and QR code. Scan the QR, or enter the certificate number below.</p>
      <form id="vf" class="pin-row" style="max-width:460px">
        <input type="text" name="code" placeholder="e.g. TG-2026-0142" value="${esc(code)}" style="text-transform:uppercase">
        <button class="btn btn-primary">Verify</button>
      </form>
      ${code ? (cert ? `<div class="cert"><div class="split" style="gap:24px;grid-template-columns:160px 1fr">
          <div>${art(p, '[Photo]', 'sm')}</div>
          <div><h3>✓ Genuine Thanjai Gold painting</h3>
          <table class="specs"><tr><td>Certificate</td><td>${esc(cert.code)}</td></tr><tr><td>Painting</td><td><a href="/product/${p.slug}">${esc(p.name)}</a></td></tr>
          <tr><td>Artisan</td><td>${esc(cert.artisan)}, ${esc(cert.family)}</td></tr><tr><td>Completed</td><td>${new Date(cert.completed).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</td></tr>
          <tr><td>Making time</td><td>${cert.weeks} weeks</td></tr><tr><td>Gold</td><td>22K gold foil</td></tr></table></div></div>
          <div class="video" style="margin-top:18px;aspect-ratio:16/7"><div><div class="play">${icon.play}</div>[Making video of this exact piece]</div></div></div>`
        : `<div class="cert" style="border-color:var(--warn)"><h3 style="color:var(--warn)">Certificate not found</h3><p>We could not find <b>${esc(code)}</b>. Please check the number, or message us on WhatsApp with a photo of your certificate.</p><a class="btn btn-wa" style="width:auto" target="_blank" rel="noopener" href="${wa('Hello, I would like to verify certificate ' + code)}">${icon.wa} Ask on WhatsApp</a></div>`) : '<p class="muted small" style="margin-top:14px">Try the sample: TG-2026-0142</p>'}
    </div>`;
    $('#vf').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = new FormData(e.target).get('code').trim().toUpperCase();
      go('/verify' + (v ? '?code=' + encodeURIComponent(v) : ''));
    });
  }

  function renderPage(key) {
    const pg = window.TG.pages[key];
    if (!pg) { render404(); return; }
    const isLearn = key.startsWith('/learn/');
    const others = TGSEO.articles().filter((a) => a.path !== key);
    const date = pg.updated ? new Date(pg.updated).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    app.innerHTML = `<div class="container page">
      <nav class="crumbs" aria-label="Breadcrumb" style="padding-top:0"><a href="/">Home</a> / ${isLearn ? '<a href="/learn">Learn</a> / ' : ''}${esc(pg.title)}</nav>
      <div class="article-grid">
        <article class="prose">
          <h1>${esc(pg.title)}</h1>
          ${date ? `<p class="byline">By the Thanjai Gold team · Updated <time datetime="${pg.updated}">${date}</time></p>` : ''}
          ${pg.html}
          ${key === '/contact' ? `<p><a class="btn btn-wa" style="width:auto" target="_blank" rel="noopener" href="${wa('Hello Thanjai Gold!')}">${icon.wa} Chat on WhatsApp</a></p>` : ''}
          <p style="margin-top:28px"><a class="btn btn-primary" href="/shop">Shop Tanjore paintings</a></p>
        </article>
        <aside class="related">
          <h2>${isLearn ? 'More guides' : 'Helpful guides'}</h2>
          <ul>${others.map((a) => `<li><a href="${a.path}">${esc(a.title)}</a></li>`).join('')}</ul>
          <h2>Popular paintings</h2>
          <ul>${[...P].sort((a, b) => a.bestseller - b.bestseller).slice(0, 4).map((p) => `<li><a href="/product/${p.slug}">${esc(p.name)}</a></li>`).join('')}</ul>
        </aside>
      </div></div>`;
  }

  function renderLearn() {
    app.innerHTML = `<div class="container page">
      <nav class="crumbs" aria-label="Breadcrumb" style="padding-top:0"><a href="/">Home</a> / Learn</nav>
      <h1>Tanjore painting guides</h1>
      <p class="intro">Everything you need to choose, place and care for an authentic Tanjore painting, from our Thanjavur artisans and art advisors.</p>
      <div class="grid-3 learn-grid">${TGSEO.articles().map((a) => `<a class="learn-card" href="${a.path}"><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p><span class="link">Read guide →</span></a>`).join('')}</div>
      <p style="margin-top:28px">Have a quick question? See our <a class="link" href="/faq">FAQs</a>.</p>
    </div>`;
  }

  function renderFaq() {
    app.innerHTML = `<div class="container page" style="max-width:860px">
      <nav class="crumbs" aria-label="Breadcrumb" style="padding-top:0"><a href="/">Home</a> / FAQ</nav>
      <h1>Tanjore painting FAQs</h1>
      <p class="intro">Quick answers about our handmade Tanjore paintings: the gold, sizes, Vastu placement, shipping, payments and returns.</p>
      ${TGSEO.faqHTML(window.TG.faqs, 3)}
      <div class="note-box" style="margin-top:28px"><b>Still have a question?</b>Our art advisors reply on WhatsApp from 9am to 9pm, every day. <a class="link" target="_blank" rel="noopener" href="${wa('Hello, I have a question about Tanjore paintings.')}">Ask on WhatsApp →</a></div>
    </div>`;
  }

  function render404() {
    app.innerHTML = `<div class="container page"><div class="empty"><h1>Page not found</h1><p>The page you are looking for has moved or doesn't exist.</p><a class="btn btn-primary" href="/">Go to homepage</a></div></div>`;
  }

  // ---------------------------------------------------------------- boot
  migrateHashUrl();
  initShell();
  interceptLinks();
  window.addEventListener('storage', updateCartCount);
  route();
})();
