/* Thanjai Gold - shared SEO module (runs in the browser AND on the server).
 * - match(): URL -> route (single routing table for client + server)
 * - meta():  route -> title, description, canonical, robots, Open Graph, JSON-LD
 * - headTags(): meta -> <head> HTML
 * - body():  route -> crawlable server-rendered HTML for <main> (replaced by the app in the browser)
 */
(function (root) {
  'use strict';
  const TG = () => root.TG;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const isPlaceholder = (v) => !v || /\[.*\]/.test(String(v));
  const BRAND = 'Thanjai Gold';
  const fit = (...options) => options.find((t) => t.length <= 60) || options[options.length - 1];

  // Old paths -> new paths (301 on the server, replaceState in the browser)
  const LEGACY = {
    '/page/shipping': '/help/shipping', '/page/returns': '/help/returns', '/page/contact': '/contact',
    '/page/spot-real': '/learn/how-to-spot-a-real-tanjore-painting', '/page/vastu': '/learn/vastu-placement-guide',
    '/page/care': '/learn/caring-for-gold-foil', '/index.html': '/',
  };
  const SIMPLE = ['cart', 'checkout', 'wall', 'custom-portraits', 'corporate', 'artisans', 'verify', 'faq', 'learn'];

  function match(pathname) {
    const t = TG();
    const p = (pathname || '/').replace(/\/+$/, '') || '/';
    const seg = p.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
    if (p === '/') return { name: 'home', path: '/' };
    if (seg[0] === 'shop' && seg.length === 1) return { name: 'shop', path: '/shop' };
    if (seg[0] === 'shop' && seg.length === 2 && t.deities.some((d) => d.slug === seg[1])) return { name: 'shop', deity: seg[1], path: p };
    if (seg[0] === 'product' && seg.length === 2 && t.products.some((x) => x.slug === seg[1])) return { name: 'product', slug: seg[1], path: p };
    if (seg[0] === 'order' && seg.length === 2) return { name: 'order', id: seg[1], path: p };
    if (seg.length === 1 && SIMPLE.includes(seg[0])) return { name: seg[0], path: p };
    if (t.pages[p]) return { name: 'page', key: p, path: p };
    return { name: '404', path: p };
  }

  // ---------------------------------------------------------------- helpers shared with the app
  const product = (slug) => TG().products.find((p) => p.slug === slug);
  const deity = (slug) => TG().deities.find((d) => d.slug === slug);
  const sizesOf = (p) => Object.keys(TG().sizes).filter((k) => p.prices[k] > 0);
  const priceRange = (p) => { const v = sizesOf(p).map((k) => p.prices[k]); return [Math.min(...v), Math.max(...v)]; };

  function productFaqs(p) {
    const t = TG(), d = deity(p.deity);
    const sizes = sizesOf(p).map((k) => `${t.sizes[k].label} (${inr(p.prices[k])})`).join(', ');
    const ready = sizesOf(p).filter((k) => p.stock[k] > 0).map((k) => t.sizes[k].label);
    return [
      { q: `Is the gold in the ${p.name} Tanjore painting real?`, a: `Yes. The ${p.name} painting is finished in genuine 22K gold foil on hand-raised relief work, set with Jaipur stones, and comes with a QR certificate of authenticity.` },
      { q: `What sizes is the ${p.name} painting available in?`, a: `It is available in ${sizes}, in a classic teak, Chettinad wood or antique gold frame. Prices include all taxes and free insured shipping.` },
      { q: `How soon will the ${p.name} painting be delivered?`, a: `${ready.length ? `The ${ready.join(' and ')} size${ready.length > 1 ? 's are' : ' is'} ready to ship and dispatch${ready.length > 1 ? '' : 'es'} within ${t.config.dispatchDays} days. ` : ''}Made-to-order sizes take about ${p.leadDays} days to make. Delivery within India usually takes 5 to 7 days after dispatch.` },
      { q: `Where should I place a ${d ? d.name : ''} Tanjore painting at home?`, a: p.vastu },
    ];
  }

  function faqHTML(list, open = 0) {
    return `<div class="faq">${list.map((f, i) => `<details class="faq-item"${i < open ? ' open' : ''}><summary><h3>${esc(f.q)}</h3></summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
  }

  function articles() {
    return Object.entries(TG().pages).filter(([, pg]) => pg.type === 'article').map(([path, pg]) => ({ path, ...pg }));
  }

  // ---------------------------------------------------------------- meta
  function ogImage(origin, slug) { return `${origin}/img/og/${slug || 'default'}.png`; }

  function crumbs(origin, items) {
    return {
      '@type': 'BreadcrumbList',
      itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + path })),
    };
  }

  function orgNode(origin) {
    const c = TG().config, b = c.business;
    const org = {
      '@type': ['Organization', 'OnlineStore'], '@id': origin + '/#org', name: BRAND, url: origin + '/',
      logo: origin + '/img/og/logo.png', description: c.tagline,
      foundingLocation: b.foundingLocation, areaServed: ['IN', 'Worldwide'],
      knowsAbout: ['Tanjore painting', 'Thanjavur painting', '22K gold foil art', 'Hindu deity paintings', 'Vastu placement'],
    };
    const addr = { '@type': 'PostalAddress', addressLocality: b.city, addressRegion: b.region, addressCountry: b.country };
    if (!isPlaceholder(b.street)) addr.streetAddress = b.street;
    if (!isPlaceholder(b.postalCode)) addr.postalCode = b.postalCode;
    org.address = addr;
    if (!isPlaceholder(b.email)) org.email = b.email;
    if (!isPlaceholder(b.phone)) org.telephone = b.phone;
    org.contactPoint = { '@type': 'ContactPoint', contactType: 'customer service', availableLanguage: ['English', 'Tamil', 'Hindi'], url: `https://wa.me/${c.whatsapp}` };
    const sameAs = Object.values(c.social || {}).filter(Boolean);
    if (sameAs.length) org.sameAs = sameAs;
    return org;
  }

  function websiteNode(origin) {
    return {
      '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: BRAND, inLanguage: 'en-IN', publisher: { '@id': origin + '/#org' },
      potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: origin + '/shop?q={search_term_string}' }, 'query-input': 'required name=search_term_string' },
    };
  }

  function faqNode(list) {
    return { '@type': 'FAQPage', mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  }

  function productNode(origin, p) {
    const t = TG(), c = t.config;
    const url = `${origin}/product/${p.slug}`;
    const year = new Date().getFullYear() + 1;
    const ret = { '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7, returnMethod: 'https://schema.org/ReturnByMail' };
    const ship = (handlingMax) => ({
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'INR' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: handlingMax, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: c.transitDays, maxValue: c.transitDays + 2, unitCode: 'DAY' },
      },
    });
    const node = {
      '@type': 'Product', '@id': url + '#product', name: `${p.name} Tanjore Painting`, url,
      description: p.story, sku: p.slug, category: 'Tanjore painting',
      image: [ogImage(origin, p.slug), origin + p.image],
      brand: { '@type': 'Brand', name: BRAND },
      material: '22K gold foil, Jaipur stones, wood',
      countryOfOrigin: 'IN',
      offers: sizesOf(p).map((k) => ({
        '@type': 'Offer', name: t.sizes[k].label, sku: `${p.slug}-${k}`, url: `${url}?size=${k}`,
        price: p.prices[k], priceCurrency: 'INR', priceValidUntil: `${year}-12-31`,
        itemCondition: 'https://schema.org/NewCondition',
        availability: p.stock[k] > 0 ? 'https://schema.org/InStock' : 'https://schema.org/MadeToOrder',
        seller: { '@id': origin + '/#org' },
        shippingDetails: ship(p.stock[k] > 0 ? c.dispatchDays : p.leadDays),
        hasMerchantReturnPolicy: ret,
      })),
    };
    // Only real reviews: add `rating` and `reviewCount` to a product in data.js once you have them.
    if (p.rating && p.reviewCount) node.aggregateRating = { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount };
    return node;
  }

  function meta(route, query, origin) {
    const t = TG();
    const q = query || new URLSearchParams();
    const m = { status: 200, robots: 'index,follow,max-image-preview:large,max-snippet:-1', ogType: 'website', image: ogImage(origin), imageAlt: `${BRAND}: handmade Tanjore paintings in 22K gold foil`, graph: [orgNode(origin), websiteNode(origin)] };
    const canon = (path) => { m.canonical = origin + path; };
    const noindex = () => { m.robots = 'noindex,follow'; };

    switch (route.name) {
      case 'home':
        m.title = 'Tanjore Paintings Online in 22K Gold | Thanjai Gold';
        m.description = 'Buy authentic, GI-tagged Tanjore paintings handmade in Thanjavur with 22K gold foil and Jaipur stones. Free insured shipping, EMI, COD and a QR certificate.';
        canon('/');
        m.graph.push(faqNode(t.faqs.slice(0, 7)), {
          '@type': 'ItemList', name: 'Bestselling Tanjore paintings',
          itemListElement: [...t.products].sort((a, b) => a.bestseller - b.bestseller).slice(0, 8).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${origin}/product/${p.slug}`, name: p.name })),
        });
        break;
      case 'shop': {
        const d = route.deity && deity(route.deity);
        const list = t.products.filter((p) => !d || p.deity === d.slug);
        if (d) {
          const T = d.title.replace(/\b\w/g, (x) => x.toUpperCase());
          m.title = fit(`${T} in 22K Gold | Thanjai Gold`, `${T} | Thanjai Gold`, T);
          m.description = `${d.intro.split('. ')[0]}. Shop ${list.length} handmade ${d.name} Tanjore painting${list.length > 1 ? 's' : ''} with free insured shipping.`.slice(0, 160);
          canon(`/shop/${d.slug}`);
          m.image = ogImage(origin, list.sort((a, b) => a.bestseller - b.bestseller)[0]?.slug);
        } else {
          m.title = 'Shop Authentic Tanjore Paintings | Thanjai Gold';
          m.description = 'Shop handmade Tanjore paintings of Krishna, Ganesha, Lakshmi, Balaji and more, in 22K gold foil. Sizes from 12×15 in, free insured shipping, EMI and COD.';
          canon('/shop');
        }
        if (q.get('q') || q.get('finder')) noindex();
        m.graph.push(
          { '@type': 'CollectionPage', name: m.title, url: m.canonical, description: m.description },
          { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${origin}/product/${p.slug}`, name: p.name })) },
          crumbs(origin, [['Home', '/'], ['Shop', '/shop'], ...(d ? [[d.name, `/shop/${d.slug}`]] : [])]),
        );
        break;
      }
      case 'product': {
        const p = product(route.slug), d = deity(p.deity);
        const [lo] = priceRange(p);
        m.title = fit(`${p.name} Tanjore Painting | Thanjai Gold`, `${p.name} Tanjore Painting`, `${p.name} | Thanjai Gold`);
        m.description = `Handmade ${p.name} Tanjore painting in 22K gold foil with Jaipur stones. From ${inr(lo)}, ${sizesOf(p).length} sizes, free insured shipping, EMI and COD.`;
        canon(`/product/${p.slug}`);
        m.ogType = 'product';
        m.image = ogImage(origin, p.slug);
        m.imageAlt = `${p.name} Tanjore painting in 22K gold foil`;
        m.price = lo;
        m.graph.push(productNode(origin, p), faqNode(productFaqs(p)), crumbs(origin, [['Home', '/'], [d.name, `/shop/${d.slug}`], [p.name, `/product/${p.slug}`]]));
        break;
      }
      case 'page': {
        const pg = t.pages[route.key];
        m.title = fit(`${pg.title} | Thanjai Gold`, pg.title);
        m.description = pg.description;
        canon(route.key);
        const section = route.key.startsWith('/learn/') ? [['Learn', '/learn']] : [];
        m.graph.push(crumbs(origin, [['Home', '/'], ...section, [pg.title, route.key]]));
        if (pg.type === 'article') {
          m.ogType = 'article';
          m.graph.push({
            '@type': 'Article', headline: pg.title, description: pg.description, url: m.canonical, mainEntityOfPage: m.canonical,
            datePublished: pg.updated, dateModified: pg.updated, inLanguage: 'en-IN', image: ogImage(origin),
            author: { '@id': origin + '/#org' }, publisher: { '@id': origin + '/#org' },
          });
        }
        if (route.key === '/about') m.graph.push({ '@type': 'AboutPage', url: m.canonical, name: pg.title, about: { '@id': origin + '/#org' } });
        if (route.key === '/contact') m.graph.push({ '@type': 'ContactPage', url: m.canonical, name: pg.title });
        break;
      }
      case 'learn':
        m.title = 'Tanjore Painting Guides: History, Sizes, Vastu | Thanjai Gold';
        m.description = 'Learn about Tanjore paintings: what they are, how to spot a real one, which size to choose, Vastu placement and how to care for 22K gold foil.';
        canon('/learn');
        m.graph.push(crumbs(origin, [['Home', '/'], ['Learn', '/learn']]), { '@type': 'ItemList', itemListElement: articles().map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: origin + a.path, name: a.title })) });
        break;
      case 'faq':
        m.title = 'Tanjore Painting FAQs: Gold, Sizes, Shipping | Thanjai Gold';
        m.description = 'Answers to common questions about Tanjore paintings: is the gold real, how to spot a genuine piece, sizes for pooja rooms, Vastu, shipping, EMI and returns.';
        canon('/faq');
        m.graph.push(faqNode(t.faqs), crumbs(origin, [['Home', '/'], ['FAQ', '/faq']]));
        break;
      case 'wall':
        m.title = 'View a Tanjore Painting on Your Wall | Thanjai Gold';
        m.description = 'Upload a photo of your wall and see any Tanjore painting at true scale before you buy. Compare 12×15, 18×24 and 24×30 in sizes in seconds.';
        canon('/wall');
        m.graph.push(crumbs(origin, [['Home', '/'], ['View on my wall', '/wall']]));
        break;
      case 'custom-portraits':
        m.title = 'Custom Tanjore Portraits from Your Photo | Thanjai Gold';
        m.description = 'Turn a family photo or wedding portrait into a hand-painted Tanjore heirloom in 22K gold foil. Sketch approval in 5 days, ready in 4 to 6 weeks.';
        canon('/custom-portraits');
        m.graph.push(crumbs(origin, [['Home', '/'], ['Custom portraits', '/custom-portraits']]), { '@type': 'Service', name: 'Custom Tanjore portrait painting', serviceType: 'Custom Tanjore painting', provider: { '@id': origin + '/#org' }, areaServed: ['IN', 'Worldwide'], url: m.canonical, description: m.description });
        break;
      case 'corporate':
        m.title = 'Corporate Diwali Gifts: Tanjore Paintings | Thanjai Gold';
        m.description = 'Authentic Tanjore paintings as corporate Diwali and client gifts. Bulk discounts from 10 pieces, branded cards, GST invoice and multi-address delivery.';
        canon('/corporate');
        m.graph.push(crumbs(origin, [['Home', '/'], ['Corporate gifts', '/corporate']]), { '@type': 'Service', name: 'Corporate gifting with Tanjore paintings', serviceType: 'Corporate gifts', provider: { '@id': origin + '/#org' }, areaServed: 'IN', url: m.canonical, description: m.description });
        break;
      case 'artisans':
        m.title = 'Meet Our Thanjavur Artisans | Thanjai Gold';
        m.description = 'Meet the GI-registered artisan families in Thanjavur who hand-make every Thanjai Gold Tanjore painting over 3 to 6 weeks.';
        canon('/artisans');
        m.graph.push(crumbs(origin, [['Home', '/'], ['Our artisans', '/artisans']]));
        break;
      case 'verify':
        m.title = 'Verify a Tanjore Painting Certificate | Thanjai Gold';
        m.description = 'Check that your Thanjai Gold Tanjore painting is genuine: enter the certificate number or scan the QR code to see the artisan and making video.';
        canon('/verify');
        m.graph.push(crumbs(origin, [['Home', '/'], ['Verify certificate', '/verify']]));
        if (q.get('code')) noindex();
        break;
      case 'cart': m.title = 'Your cart | Thanjai Gold'; m.description = 'Your Thanjai Gold cart.'; canon('/cart'); noindex(); break;
      case 'checkout': m.title = 'Checkout | Thanjai Gold'; m.description = 'Secure checkout.'; canon('/checkout'); noindex(); break;
      case 'order': m.title = 'Order placed | Thanjai Gold'; m.description = 'Thank you for your order.'; canon(route.path); noindex(); break;
      default:
        m.status = 404; m.title = 'Page not found | Thanjai Gold'; m.description = 'The page you are looking for does not exist.'; canon(route.path); noindex();
    }
    return m;
  }

  function headTags(m) {
    const a = (s) => esc(s);
    const tags = [
      `<meta name="description" content="${a(m.description)}">`,
      `<meta name="robots" content="${a(m.robots)}">`,
      `<link rel="canonical" href="${a(m.canonical)}">`,
      `<link rel="alternate" hreflang="en-IN" href="${a(m.canonical)}">`,
      `<link rel="alternate" hreflang="x-default" href="${a(m.canonical)}">`,
      `<meta property="og:site_name" content="${BRAND}">`,
      `<meta property="og:locale" content="en_IN">`,
      `<meta property="og:type" content="${a(m.ogType)}">`,
      `<meta property="og:title" content="${a(m.title)}">`,
      `<meta property="og:description" content="${a(m.description)}">`,
      `<meta property="og:url" content="${a(m.canonical)}">`,
      `<meta property="og:image" content="${a(m.image)}">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:alt" content="${a(m.imageAlt)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${a(m.title)}">`,
      `<meta name="twitter:description" content="${a(m.description)}">`,
      `<meta name="twitter:image" content="${a(m.image)}">`,
      `<meta name="twitter:image:alt" content="${a(m.imageAlt)}">`,
    ];
    if (m.price) tags.push(`<meta property="product:price:amount" content="${m.price}">`, `<meta property="product:price:currency" content="INR">`);
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': m.graph }).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json">${json}</script>`);
    return tags.map((x) => x.replace(/^<(\w+)/, '<$1 data-seo')).join('\n  ');
  }

  // ---------------------------------------------------------------- server-rendered body (crawlable HTML)
  function crumbHTML(items) {
    return `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a> / ` : esc(n))).join('')}</nav>`;
  }
  function productLi(p) {
    const [lo, hi] = priceRange(p);
    return `<li><a href="/product/${p.slug}">${esc(p.name)} Tanjore painting</a>: ${inr(lo)}${hi > lo ? ' to ' + inr(hi) : ''}</li>`;
  }

  function body(route, query) {
    const t = TG(), q = query || new URLSearchParams();
    const wrap = (html) => `<div class="container page ssr">${html}</div>`;
    switch (route.name) {
      case 'home':
        return wrap(`<h1>Authentic Tanjore paintings, finished in 22K gold foil</h1>
<p>Every piece is made by hand by a Thanjavur artisan family, signed, and shipped with a certificate of authenticity. Free insured shipping across India, 7-day returns, no-cost EMI and cash on delivery.</p>
<h2>Shop by deity</h2><ul>${t.deities.map((d) => `<li><a href="/shop/${d.slug}">${esc(d.title)}</a></li>`).join('')}</ul>
<h2>Bestsellers</h2><ul>${[...t.products].sort((a, b) => a.bestseller - b.bestseller).slice(0, 8).map(productLi).join('')}</ul>
<h2>What is a Tanjore painting?</h2><p>${esc(t.faqs[0].a)} <a href="/learn/what-is-tanjore-painting">Read the full guide</a>.</p>
<h2>Frequently asked questions</h2>${faqHTML(t.faqs.slice(1, 7))}`);
      case 'shop': {
        const d = route.deity && deity(route.deity);
        const list = t.products.filter((p) => !d || p.deity === d.slug);
        return wrap(`${crumbHTML([['Home', '/'], ['Shop', '/shop'], ...(d ? [[d.name, '']] : [])])}
<h1>${d ? esc(d.title) : 'All Tanjore paintings'}</h1>
<p>${d ? esc(d.intro) : 'Handmade Tanjore paintings in 22K gold foil and Jaipur stones, made by artisan families in Thanjavur.'}</p>
<ul>${list.map(productLi).join('')}</ul>
<h2>Why buy from Thanjai Gold?</h2><ul><li>Handmade in Thanjavur with genuine 22K gold foil and Jaipur stones</li><li>QR certificate of authenticity with every painting</li><li>Free insured shipping in a wooden crate, 7-day returns</li><li>No-cost EMI, UPI and cash on delivery</li></ul>
<p>Read our <a href="/learn/tanjore-painting-size-guide">size guide</a> and <a href="/learn/vastu-placement-guide">Vastu placement guide</a>.</p>
<h2>Shop by deity</h2><ul>${t.deities.map((x) => `<li><a href="/shop/${x.slug}">${esc(x.name)}</a></li>`).join('')}</ul>`);
      }
      case 'product': {
        const p = product(route.slug), d = deity(p.deity);
        return wrap(`${crumbHTML([['Home', '/'], [d.name, `/shop/${d.slug}`], [p.name, '']])}
<h1>${esc(p.name)}</h1>
<img src="${esc(p.image)}" alt="${esc(p.name)} Tanjore painting in 22K gold foil" width="300" height="400">
<p>${sizesOf(p).map((k) => `${t.sizes[k].label}: ${inr(p.prices[k])}`).join(' · ')} (incl. all taxes, free insured shipping)</p>
<h2>The story</h2><p>${esc(p.story)}</p>
<h2>Vastu placement</h2><p>${esc(p.vastu)}</p>
<h2>Specifications</h2><ul><li>Materials: 22K gold foil, Jaipur stones, natural colours on a seasoned wooden board</li><li>Making time: 3 to 6 weeks of handwork</li><li>Certificate of authenticity with QR verification</li></ul>
<h2>Questions about this painting</h2>${faqHTML(productFaqs(p))}`);
      }
      case 'page': {
        const pg = t.pages[route.key];
        return wrap(`${crumbHTML([['Home', '/'], ...(route.key.startsWith('/learn/') ? [['Learn', '/learn']] : []), [pg.title, '']])}<article class="prose"><h1>${esc(pg.title)}</h1>${pg.html}</article>`);
      }
      case 'learn':
        return wrap(`<h1>Tanjore painting guides</h1><ul>${articles().map((a) => `<li><a href="${a.path}">${esc(a.title)}</a>: ${esc(a.description)}</li>`).join('')}</ul>`);
      case 'faq':
        return wrap(`<h1>Tanjore painting FAQs</h1>${faqHTML(t.faqs)}`);
      case 'wall':
        return wrap(`${crumbHTML([['Home', '/'], ['View on my wall', '']])}<h1>See a Tanjore painting on your own wall</h1>
<p>Not sure which size to buy? Upload a photo of your pooja room or living-room wall, tell us roughly how wide the visible wall is, and drag the painting into place. Every painting is drawn at true scale, including the frame, so you can compare the 12 × 15 in, 18 × 24 in and 24 × 30 in sizes before you order.</p>
<h2>Tips for an accurate preview</h2><ul><li>Stand straight in front of the wall and include the full width you want to use.</li><li>Use a known object for scale: a standard door is about 36 in wide and a switchboard about 4 in.</li><li>Hang the centre of the painting at about 57 to 60 in from the floor.</li></ul>
<p>Read the <a href="/learn/tanjore-painting-size-guide">Tanjore painting size guide</a> or <a href="/shop">browse all paintings</a>.</p>`);
      case 'custom-portraits':
        return wrap(`${crumbHTML([['Home', '/'], ['Custom portraits', '']])}<h1>Custom Tanjore portraits from your photo</h1>
<p>Turn a family photo, a wedding portrait or a beloved family deity into a hand-painted Tanjore heirloom, finished in 22K gold foil and Jaipur stones by our Thanjavur artisans.</p>
<h2>How does a custom Tanjore portrait work?</h2><ol><li>Share your photo and preferred size on WhatsApp or the enquiry form.</li><li>Our artisan sends a pencil sketch for your approval within 5 days.</li><li>The painting is made by hand in 4 to 6 weeks, with progress photos.</li><li>It is shipped insured in a wooden crate with a certificate of authenticity.</li></ol>
<p>Custom portraits are made in 12 × 15 in, 18 × 24 in, 24 × 30 in and larger sizes, with a 50% advance and the balance before dispatch.</p>`);
      case 'corporate':
        return wrap(`${crumbHTML([['Home', '/'], ['Corporate gifts', '']])}<h1>Corporate Diwali gifts: authentic Tanjore paintings</h1>
<p>Authentic Tanjore paintings make memorable corporate gifts for Diwali, Pongal, client milestones and employee awards. We add branded message cards, deliver to multiple addresses, and provide a GST invoice.</p>
<h2>Bulk pricing</h2><ul><li>10 to 24 pieces: 8% off</li><li>25 to 49 pieces: 12% off</li><li>50 or more pieces: 15% off plus free branding</li></ul>
<h2>Popular corporate gifts</h2><ul>${t.products.filter((p) => p.occasions.includes('corporate')).map(productLi).join('')}</ul>`);
      case 'artisans':
        return wrap(`${crumbHTML([['Home', '/'], ['Our artisans', '']])}<h1>Our Thanjavur artisan families</h1>
<p>Every Thanjai Gold painting is made by a GI-registered artisan family in Thanjavur, Tamil Nadu. Each piece takes 3 to 6 weeks: preparing the wooden board, building the chalk-paste relief, applying 22K gold foil, setting Jaipur stones and painting the figures.</p>
<p>Every painting carries a certificate with the artisan's name and a QR code linking to the making video of that exact piece. <a href="/learn/what-is-tanjore-painting">Learn how a Tanjore painting is made</a>.</p>`);
      case 'verify':
        return wrap(`${crumbHTML([['Home', '/'], ['Verify certificate', '']])}<h1>Verify your Tanjore painting certificate</h1>
<p>Every Thanjai Gold painting comes with a signed certificate of authenticity and a QR code. Scan the QR code, or enter the certificate number, to see the painting, the artisan who made it, the completion date and the making video.</p>
<p>A genuine Tanjore painting has raised relief, 22K gold foil, a wooden base and hand-set stones. <a href="/learn/how-to-spot-a-real-tanjore-painting">Read the 5 checks for a real Tanjore painting</a>.</p>`);
      case '404':
        return wrap('<h1>Page not found</h1><p><a href="/">Go to the homepage</a></p>');
      default: {
        const m = meta(route, q, '');
        return wrap(`<h1>${esc(m.title.replace(' | Thanjai Gold', ''))}</h1><p>${esc(m.description)}</p>`);
      }
    }
  }

  root.TGSEO = { match, meta, headTags, body, LEGACY, productFaqs, faqHTML, articles, priceRange, sizesOf, esc, inr };
})(typeof window !== 'undefined' ? window : globalThis);
