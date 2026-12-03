// ============================================================
// Thanjai Gold - catalogue & site configuration.
// Edit this file to change products, prices, stock and copy.
// Prices are SAMPLES. Text in [brackets] = placeholder for real content.
// ============================================================
window.TG = {
  config: {
    brand: 'Thanjai Gold',
    // Placeholder number - replace with the real WhatsApp business number (country code, no +).
    whatsapp: '919000000000',
    announcement: 'Diwali gifting: order by 5 Nov for delivery before the festival',
    announcement2: 'Free insured shipping across India',
    emiMonths: 6,
    giftWrapPrice: 299,
    codLimit: 50000, // COD offered for orders up to this value
    dispatchDays: 2, // in-stock pieces ship within N days
    transitDays: 5, // typical courier transit days
    serviceablePinPrefixes: null, // e.g. ['6','5','4'] to restrict; null = all India
  },

  sizes: {
    s: { id: 's', label: '12 × 15 in', w: 12, h: 15, note: 'Pooja shelf', short: 'Shelf' },
    m: { id: 'm', label: '18 × 24 in', w: 18, h: 24, note: 'Most popular', short: 'Popular' },
    l: { id: 'l', label: '24 × 30 in', w: 24, h: 30, note: 'Living room', short: 'Large' },
  },

  frames: [
    { id: 'teak', name: 'Classic teak', swatch: '#B8862B', add: 0 },
    { id: 'chettinad', name: 'Chettinad wood', swatch: '#6B3F1F', add: 1200 },
    { id: 'antique', name: 'Antique gold', swatch: '#E0B85A', add: 2500 },
  ],

  deities: [
    { slug: 'krishna', name: 'Krishna', color: '#0F4D3A' },
    { slug: 'ganesha', name: 'Ganesha', color: '#7B1D1D' },
    { slug: 'lakshmi', name: 'Lakshmi', color: '#5B1F47' },
    { slug: 'balaji', name: 'Balaji', color: '#1F3557' },
    { slug: 'murugan', name: 'Murugan', color: '#7B1D1D' },
    { slug: 'shiva-parvati', name: 'Shiva-Parvati', color: '#0F4D3A' },
    { slug: 'ram-darbar', name: 'Ram Darbar', color: '#5B1F47' },
    { slug: 'devi', name: 'Devi', color: '#1F3557' },
  ],

  occasions: [
    { slug: 'housewarming', name: 'Griha Pravesh', blurb: 'Ganesha & Lakshmi for new homes', color: '#7B1D1D' },
    { slug: 'wedding', name: 'Weddings', blurb: 'Radha-Krishna, Shiva-Parvati', color: '#5B1F47' },
    { slug: 'corporate', name: 'Corporate Diwali', blurb: 'Bulk pricing from 10 pieces', color: '#0F4D3A', link: '#/corporate' },
    { slug: 'diwali', name: 'Diwali', blurb: 'Lakshmi & Ganesha for prosperity', color: '#B8862B' },
    { slug: 'parents', name: 'For parents', blurb: 'Timeless pieces for the pooja room', color: '#1F3557' },
  ],

  // prices: per size id. stock: units ready to ship per size (0 = made to order).
  products: [
    {
      slug: 'baby-krishna-butter-pot', name: 'Baby Krishna with Butter Pot', deity: 'krishna', color: '#0F4D3A',
      badge: 'Bestseller', defaultSize: 'm', prices: { s: 6800, m: 14500, l: 22900 }, stock: { s: 4, m: 2, l: 0 },
      leadDays: 21, occasions: ['housewarming', 'parents', 'diwali'], bestseller: 1,
      story: 'Baby Krishna holding a pot of butter, the playful Navaneetha Krishna, is a symbol of joy and abundance in the home. [Write the story of this piece and why families choose it.]',
      vastu: 'Place on the east or north-east wall of the pooja room or living room, at eye level, facing west or south-west so that the family faces the deity while praying.',
    },
    {
      slug: 'vinayaka-lotus-throne', name: 'Vinayaka on Lotus Throne', deity: 'ganesha', color: '#7B1D1D',
      badge: 'Housewarming pick', defaultSize: 's', prices: { s: 6900, m: 13800, l: 21500 }, stock: { s: 6, m: 3, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'corporate', 'diwali'], bestseller: 2, shipsFast: true,
      story: 'Lord Vinayaka seated on a lotus throne, remover of obstacles, is traditionally the first painting placed in a new home. [Write the story of this piece.]',
      vastu: 'Ideal near the main entrance (inside, facing the door) or on the north-east wall of the pooja room.',
    },
    {
      slug: 'gaja-lakshmi', name: 'Gaja Lakshmi', deity: 'lakshmi', color: '#5B1F47',
      badge: 'Diwali favourite', defaultSize: 'm', prices: { s: 7400, m: 15800, l: 24600 }, stock: { s: 3, m: 1, l: 0 },
      leadDays: 21, occasions: ['diwali', 'housewarming', 'wedding'], bestseller: 3,
      story: 'Goddess Lakshmi seated on a lotus, bathed by two elephants, the Gaja Lakshmi form invites prosperity into the home. [Write the story of this piece.]',
      vastu: 'Place on the north wall (the direction of Kubera) of the living room or pooja room.',
    },
    {
      slug: 'ram-darbar-pattabhishekam', name: 'Ram Darbar (Pattabhishekam)', deity: 'ram-darbar', color: '#1F3557',
      badge: 'Masterpiece', defaultSize: 'l', prices: { s: 11800, m: 19600, l: 28500 }, stock: { s: 1, m: 0, l: 0 },
      leadDays: 21, occasions: ['housewarming', 'parents', 'wedding'], bestseller: 4,
      story: 'The coronation of Sri Rama with Sita, Lakshmana, Bharata, Shatrughna and Hanuman, a symbol of dharma and family harmony. [Write the story of this piece.]',
      vastu: 'Best on the east wall of the living room, where the whole family gathers.',
    },
    {
      slug: 'radha-krishna-rasleela', name: 'Radha Krishna Rasleela', deity: 'krishna', color: '#5B1F47',
      defaultSize: 'm', prices: { s: 8600, m: 18200, l: 27400 }, stock: { s: 2, m: 2, l: 0 },
      leadDays: 21, occasions: ['wedding'], bestseller: 5,
      story: 'Radha and Krishna in the eternal dance of divine love, a cherished wedding and anniversary gift. [Write the story of this piece.]',
      vastu: 'Place in the living room on the north or east wall. Avoid the bedroom headboard wall.',
    },
    {
      slug: 'annapoorani', name: 'Annapoorani', deity: 'devi', color: '#0F4D3A',
      defaultSize: 'm', prices: { s: 4600, m: 9400, l: 15200 }, stock: { s: 3, m: 2, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'parents'], bestseller: 8,
      story: 'Goddess Annapoorani, the giver of food and nourishment, traditionally placed near the kitchen or dining area. [Write the story of this piece.]',
      vastu: 'Place on the east wall of the dining area or near (not inside) the kitchen.',
    },
    {
      slug: 'venkateswara-balaji', name: 'Sri Venkateswara (Balaji)', deity: 'balaji', color: '#1F3557',
      defaultSize: 'm', prices: { s: 10400, m: 22000, l: 33500 }, stock: { s: 2, m: 1, l: 0 },
      leadDays: 24, occasions: ['housewarming', 'parents', 'corporate'], bestseller: 6,
      story: 'Lord Venkateswara of Tirumala, adorned with Jaipur stones and gold foil on his crown and ornaments. [Write the story of this piece.]',
      vastu: 'Place on the east wall of the pooja room, facing west.',
    },
    {
      slug: 'murugan-valli-deivanai', name: 'Murugan with Valli & Deivanai', deity: 'murugan', color: '#7B1D1D',
      defaultSize: 'm', prices: { s: 7800, m: 16500, l: 25800 }, stock: { s: 2, m: 0, l: 0 },
      leadDays: 21, occasions: ['wedding', 'parents'], bestseller: 9,
      story: 'Lord Murugan on his peacock with his consorts Valli and Deivanai. [Write the story of this piece.]',
      vastu: 'Place on the east or north-east wall of the pooja room.',
    },
    {
      slug: 'shiva-parvati-kailash', name: 'Shiva-Parvati at Kailash', deity: 'shiva-parvati', color: '#0F4D3A',
      defaultSize: 'm', prices: { s: 9200, m: 19800, l: 29900 }, stock: { s: 1, m: 1, l: 0 },
      leadDays: 24, occasions: ['wedding'], bestseller: 7,
      story: 'Shiva and Parvati seated on Mount Kailash with Nandi, the ideal of marital harmony. [Write the story of this piece.]',
      vastu: 'Place on the north-east wall of the living room or pooja room.',
    },
    {
      slug: 'dancing-ganesha', name: 'Dancing Ganesha', deity: 'ganesha', color: '#B8862B',
      defaultSize: 's', prices: { s: 4800, m: 10200, l: 16800 }, stock: { s: 8, m: 2, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'corporate', 'diwali'], bestseller: 10, shipsFast: true,
      story: 'Nritya Ganapati, the joyful dancing Ganesha, a bright and affordable first Tanjore painting. [Write the story of this piece.]',
      vastu: 'Place on the north-east wall or near the entrance, facing inwards.',
    },
    {
      slug: 'ashta-lakshmi', name: 'Ashta Lakshmi', deity: 'lakshmi', color: '#5B1F47',
      defaultSize: 'l', prices: { s: 0, m: 21800, l: 32000 }, stock: { s: 0, m: 1, l: 0 },
      leadDays: 28, occasions: ['diwali', 'corporate', 'housewarming'], bestseller: 11,
      story: 'The eight forms of Goddess Lakshmi in a single composition, a statement piece for a large wall. [Write the story of this piece.]',
      vastu: 'Place on the north wall of the living room.',
    },
    {
      slug: 'krishna-with-kamadhenu', name: 'Krishna with Kamadhenu', deity: 'krishna', color: '#0F4D3A',
      defaultSize: 's', prices: { s: 4500, m: 9800, l: 15900 }, stock: { s: 5, m: 1, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'parents', 'diwali'], bestseller: 12, shipsFast: true,
      story: 'Krishna with the wish-fulfilling cow Kamadhenu, a symbol of plenty. [Write the story of this piece.]',
      vastu: 'Place on the north-east wall of the pooja room.',
    },
  ],

  // Sample certificates for the "Verify certificate" page. Replace with a real lookup later.
  certificates: [
    { code: 'TG-2026-0142', product: 'baby-krishna-butter-pot', artisan: '[Artisan name]', family: '[Family name], Thanjavur', completed: '2026-09-14', weeks: 4 },
    { code: 'TG-2026-0157', product: 'gaja-lakshmi', artisan: '[Artisan name]', family: '[Family name], Thanjavur', completed: '2026-10-02', weeks: 5 },
    { code: 'TG-2026-0163', product: 'ram-darbar-pattabhishekam', artisan: '[Artisan name]', family: '[Family name], Thanjavur', completed: '2026-10-21', weeks: 6 },
  ],

  artisans: [
    { name: '[Artisan name]', family: '[Family name]', years: '[30+] years', specialty: 'Krishna & Lakshmi compositions', story: '[Third-generation artisan. Write their story, village and what makes their work distinctive.]' },
    { name: '[Artisan name]', family: '[Family name]', years: '[25+] years', specialty: 'Large-format Ram Darbar & Balaji', story: '[Write their story.]' },
    { name: '[Artisan name]', family: '[Family name]', years: '[15+] years', specialty: 'Ganesha & small pooja pieces', story: '[Write their story.]' },
  ],

  reviews: [
    { text: '[Customer review: packing and arrival condition]', who: '[Name], [City]' },
    { text: '[Customer review: how the gold looks in person]', who: '[Name], [City]' },
    { text: '[Customer review: help from the WhatsApp advisor]', who: '[Name], [City]' },
  ],
};

// Dummy images (generated by scripts/gen-images.js). To use a real photo, set `image`
// on the product/deity above (e.g. image: '/img/real/baby-krishna.jpg') and it wins.
window.TG.products.forEach((p) => { if (!p.image) p.image = '/img/products/' + p.slug + '.svg'; });
window.TG.deities.forEach((d) => { if (!d.image) d.image = '/img/deities/' + d.slug + '.svg'; });
