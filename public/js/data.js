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
    // SEO: public site URL (no trailing slash). The server can override with the SITE_URL env var.
    siteUrl: 'https://www.thanjaigold.com',
    tagline: 'Authentic Tanjore paintings in 22K gold foil, handmade in Thanjavur',
    business: {
      legalName: 'Thanjai Gold',
      foundingLocation: 'Thanjavur, Tamil Nadu, India',
      street: '[Studio street address]', city: 'Thanjavur', region: 'Tamil Nadu', postalCode: '[613001]', country: 'IN',
      email: '[hello@yourdomain.com]', phone: '[+91 90000 00000]',
      hours: 'Mo-Su 09:00-21:00',
    },
    // Social profiles: fill in the real URLs. Empty ones are hidden (and left out of schema "sameAs").
    social: { instagram: '', facebook: '', youtube: '', pinterest: '', x: '' },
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
    { slug: 'krishna', name: 'Krishna', color: '#0F4D3A', title: "Krishna Tanjore paintings", intro: "Krishna is the most painted deity in the Thanjavur tradition: baby Krishna with butter, Krishna with Radha, and Krishna with Kamadhenu. Shown with blue skin, a peacock feather and gold-foil ornaments, Krishna paintings bring joy and devotion to pooja rooms and living rooms." },
    { slug: 'ganesha', name: 'Ganesha', color: '#7B1D1D', title: "Ganesha Tanjore paintings", intro: "Lord Ganesha (Vinayaka) is worshipped before every new beginning, which makes a Ganesha Tanjore painting the classic first piece for a new home, office or shop. Choose from seated, lotus-throne and dancing Ganesha in 22K gold foil." },
    { slug: 'lakshmi', name: 'Lakshmi', color: '#5B1F47', title: "Lakshmi Tanjore paintings", intro: "Goddess Lakshmi is the goddess of wealth and prosperity. Gaja Lakshmi and Ashta Lakshmi Tanjore paintings are the most popular choices for Diwali, Akshaya Tritiya, new businesses and the north wall of the home." },
    { slug: 'balaji', name: 'Balaji', color: '#1F3557', title: "Balaji (Venkateswara) Tanjore paintings", intro: "Sri Venkateswara of Tirumala, lovingly called Balaji, is one of the most requested subjects for pooja rooms across South India. Our Balaji paintings feature a gold-foil crown, the white namam and Jaipur stones." },
    { slug: 'murugan', name: 'Murugan', color: '#7B1D1D', title: "Murugan Tanjore paintings", intro: "Lord Murugan (Kartikeya, Subramanya) holds a special place in Tamil homes. Our Murugan Tanjore paintings show him with his vel, his peacock, and his consorts Valli and Deivanai." },
    { slug: 'shiva-parvati', name: 'Shiva-Parvati', color: '#0F4D3A', title: "Shiva-Parvati Tanjore paintings", intro: "Shiva and Parvati represent the ideal divine couple. A Shiva-Parvati Tanjore painting is a meaningful wedding or anniversary gift and a powerful presence in the north-east of the home." },
    { slug: 'ram-darbar', name: 'Ram Darbar', color: '#5B1F47', title: "Ram Darbar Tanjore paintings", intro: "The Ram Darbar, or Pattabhishekam, shows the coronation of Sri Rama with Sita, his brothers and Hanuman. It is one of the largest and most detailed Tanjore compositions, chosen as a symbol of dharma and family unity." },
    { slug: 'devi', name: 'Devi', color: '#1F3557', title: "Devi Tanjore paintings", intro: "Paintings of the Goddess in her many forms, including Annapoorani, the giver of food and nourishment, made in the Thanjavur style with 22K gold foil." },
  ],

  occasions: [
    { slug: 'housewarming', name: 'Griha Pravesh', blurb: 'Ganesha & Lakshmi for new homes', color: '#7B1D1D' },
    { slug: 'wedding', name: 'Weddings', blurb: 'Radha-Krishna, Shiva-Parvati', color: '#5B1F47' },
    { slug: 'corporate', name: 'Corporate Diwali', blurb: 'Bulk pricing from 10 pieces', color: '#0F4D3A', link: '/corporate' },
    { slug: 'diwali', name: 'Diwali', blurb: 'Lakshmi & Ganesha for prosperity', color: '#B8862B' },
    { slug: 'parents', name: 'For parents', blurb: 'Timeless pieces for the pooja room', color: '#1F3557' },
  ],

  // prices: per size id. stock: units ready to ship per size (0 = made to order).
  products: [
    {
      slug: 'baby-krishna-butter-pot', name: 'Baby Krishna with Butter Pot', deity: 'krishna', color: '#0F4D3A',
      badge: 'Bestseller', defaultSize: 'm', prices: { s: 6800, m: 14500, l: 22900 }, stock: { s: 4, m: 2, l: 0 },
      leadDays: 21, occasions: ['housewarming', 'parents', 'diwali'], bestseller: 1,
      story: "Navaneetha Krishna, baby Krishna clutching a pot of fresh butter, is one of the most loved subjects in Thanjavur painting. The blue-skinned child sits on a lotus pedestal under a gem-set arch, wearing a raised gold-foil crown, necklaces and anklets set with Jaipur stones. Families choose it for a new baby, a housewarming or the pooja room as a symbol of joy, innocence and abundance.",
      vastu: 'Place on the east or north-east wall of the pooja room or living room, at eye level, facing west or south-west so that the family faces the deity while praying.',
    },
    {
      slug: 'vinayaka-lotus-throne', name: 'Vinayaka on Lotus Throne', deity: 'ganesha', color: '#7B1D1D',
      badge: 'Housewarming pick', defaultSize: 's', prices: { s: 6900, m: 13800, l: 21500 }, stock: { s: 6, m: 3, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'corporate', 'diwali'], bestseller: 2, shipsFast: true,
      story: "Lord Vinayaka (Ganesha), the remover of obstacles, is seated on a lotus throne beneath a gem-set arch (prabhavali). Because every new beginning starts with Ganesha, this is the most common first Tanjore painting placed in a new home or office. The raised gesso work on his crown and ornaments is finished in 22K gold foil.",
      vastu: 'Ideal near the main entrance (inside, facing the door) or on the north-east wall of the pooja room.',
    },
    {
      slug: 'gaja-lakshmi', name: 'Gaja Lakshmi', deity: 'lakshmi', color: '#5B1F47',
      badge: 'Diwali favourite', defaultSize: 'm', prices: { s: 7400, m: 15800, l: 24600 }, stock: { s: 3, m: 1, l: 0 },
      leadDays: 21, occasions: ['diwali', 'housewarming', 'wedding'], bestseller: 3,
      story: "Gaja Lakshmi shows Goddess Lakshmi seated on a lotus, holding lotuses, while elephants (gaja) pour water over her. The form represents prosperity, fertility and royal abundance, which is why it is a favourite for Diwali, Akshaya Tritiya and new businesses.",
      vastu: 'Place on the north wall (the direction of Kubera) of the living room or pooja room.',
    },
    {
      slug: 'ram-darbar-pattabhishekam', name: 'Ram Darbar (Pattabhishekam)', deity: 'ram-darbar', color: '#1F3557',
      badge: 'Masterpiece', defaultSize: 'l', prices: { s: 11800, m: 19600, l: 28500 }, stock: { s: 1, m: 0, l: 0 },
      leadDays: 21, occasions: ['housewarming', 'parents', 'wedding'], bestseller: 4,
      story: "The Pattabhishekam (coronation) of Sri Rama shows Rama and Sita enthroned, with Lakshmana, Bharata, Shatrughna and Hanuman in attendance. It is a large, detailed composition that takes the longest to make, and is chosen for living rooms as a symbol of dharma, loyalty and family harmony.",
      vastu: 'Best on the east wall of the living room, where the whole family gathers.',
    },
    {
      slug: 'radha-krishna-rasleela', name: 'Radha Krishna Rasleela', deity: 'krishna', color: '#5B1F47',
      defaultSize: 'm', prices: { s: 8600, m: 18200, l: 27400 }, stock: { s: 2, m: 2, l: 0 },
      leadDays: 21, occasions: ['wedding'], bestseller: 5,
      story: "Radha and Krishna together express divine love (prema). Shown side by side under a gold-foil arch, this composition is one of the most popular wedding, engagement and anniversary gifts in South India.",
      vastu: 'Place in the living room on the north or east wall. Avoid the bedroom headboard wall.',
    },
    {
      slug: 'annapoorani', name: 'Annapoorani', deity: 'devi', color: '#0F4D3A',
      defaultSize: 'm', prices: { s: 4600, m: 9400, l: 15200 }, stock: { s: 3, m: 2, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'parents'], bestseller: 8,
      story: "Goddess Annapoorani, a form of Parvati, holds a golden vessel and ladle and is believed to ensure that a home never lacks food. Many families place her painting in the dining area or near the kitchen, and it is a thoughtful gift for parents and new homes.",
      vastu: 'Place on the east wall of the dining area or near (not inside) the kitchen.',
    },
    {
      slug: 'venkateswara-balaji', name: 'Sri Venkateswara (Balaji)', deity: 'balaji', color: '#1F3557',
      defaultSize: 'm', prices: { s: 10400, m: 22000, l: 33500 }, stock: { s: 2, m: 1, l: 0 },
      leadDays: 24, occasions: ['housewarming', 'parents', 'corporate'], bestseller: 6,
      story: "Sri Venkateswara, the presiding deity of Tirumala, is shown with the white namam on his forehead and a tall crown richly worked in gold foil and stones. It is one of the most requested Tanjore paintings for pooja rooms in Tamil Nadu, Andhra Pradesh and Karnataka.",
      vastu: 'Place on the east wall of the pooja room, facing west.',
    },
    {
      slug: 'murugan-valli-deivanai', name: 'Murugan with Valli & Deivanai', deity: 'murugan', color: '#7B1D1D',
      defaultSize: 'm', prices: { s: 7800, m: 16500, l: 25800 }, stock: { s: 2, m: 0, l: 0 },
      leadDays: 21, occasions: ['wedding', 'parents'], bestseller: 9,
      story: "Lord Murugan (Kartikeya) holds his vel (spear) and is flanked by his consorts Valli and Deivanai. Murugan is especially revered in Tamil Nadu; this composition is chosen for blessings of courage, wisdom and a happy married life.",
      vastu: 'Place on the east or north-east wall of the pooja room.',
    },
    {
      slug: 'shiva-parvati-kailash', name: 'Shiva-Parvati at Kailash', deity: 'shiva-parvati', color: '#0F4D3A',
      defaultSize: 'm', prices: { s: 9200, m: 19800, l: 29900 }, stock: { s: 1, m: 1, l: 0 },
      leadDays: 24, occasions: ['wedding'], bestseller: 7,
      story: "Shiva and Parvati are shown together at Mount Kailash, with the crescent moon in Shiva's hair. As the ideal divine couple, this painting is a meaningful wedding and anniversary gift.",
      vastu: 'Place on the north-east wall of the living room or pooja room.',
    },
    {
      slug: 'dancing-ganesha', name: 'Dancing Ganesha', deity: 'ganesha', color: '#B8862B',
      defaultSize: 's', prices: { s: 4800, m: 10200, l: 16800 }, stock: { s: 8, m: 2, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'corporate', 'diwali'], bestseller: 10, shipsFast: true,
      story: "Nritya Ganapati, the dancing form of Ganesha, celebrates joy and creativity. Its compact 12 × 15 in size makes it an affordable first Tanjore painting and a popular corporate gift.",
      vastu: 'Place on the north-east wall or near the entrance, facing inwards.',
    },
    {
      slug: 'ashta-lakshmi', name: 'Ashta Lakshmi', deity: 'lakshmi', color: '#5B1F47',
      defaultSize: 'l', prices: { s: 0, m: 21800, l: 32000 }, stock: { s: 0, m: 1, l: 0 },
      leadDays: 28, occasions: ['diwali', 'corporate', 'housewarming'], bestseller: 11,
      story: "Ashta Lakshmi brings together the eight forms of Goddess Lakshmi, each representing a different kind of wealth: prosperity, grain, courage, progeny, victory, knowledge, riches and royalty. It is a statement piece made in larger sizes only.",
      vastu: 'Place on the north wall of the living room.',
    },
    {
      slug: 'krishna-with-kamadhenu', name: 'Krishna with Kamadhenu', deity: 'krishna', color: '#0F4D3A',
      defaultSize: 's', prices: { s: 4500, m: 9800, l: 15900 }, stock: { s: 5, m: 1, l: 0 },
      leadDays: 18, occasions: ['housewarming', 'parents', 'diwali'], bestseller: 12, shipsFast: true,
      story: "Krishna stands beside Kamadhenu, the divine wish-fulfilling cow, in a pastoral Vrindavan scene. It symbolises plenty and nourishment and is a small, gift-friendly piece.",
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


  // Answer-first FAQs (shown on /faq and the homepage, and marked up as FAQPage schema).
  faqs: [
    { q: 'What is a Tanjore painting?', a: 'A Tanjore (Thanjavur) painting is a classical South Indian art form from Thanjavur, Tamil Nadu. It is painted on a wooden board covered with cloth, with raised relief work in chalk paste, decorated with gold foil and semi-precious stones, and usually shows Hindu deities. Thanjavur paintings are a registered Geographical Indication (GI) of Tamil Nadu.' },
    { q: 'Is the gold in a Tanjore painting real?', a: 'Yes. Every Thanjai Gold painting uses genuine 22K gold foil on the raised ornaments, crowns and arches. Real gold foil keeps a soft, warm glow for generations and does not tarnish, unlike the imitation foil used in cheap prints.' },
    { q: 'How can I tell if a Tanjore painting is genuine?', a: 'Check for five things: raised 3D relief you can feel, warm 22K gold foil that does not look brassy, a solid wooden base, hand-set Jaipur stones, and a certificate naming the artisan. Every Thanjai Gold painting has a QR certificate you can verify online.' },
    { q: 'How long does it take to make a Tanjore painting?', a: 'A Tanjore painting takes 3 to 6 weeks of handwork depending on size and detail. Ready-to-ship pieces dispatch in 2 days; made-to-order sizes take 18 to 28 days.' },
    { q: 'Which size Tanjore painting is best for a pooja room?', a: 'For a pooja shelf or mandir, choose 12 × 15 in. For a pooja-room wall, 18 × 24 in is the most popular size. For a living-room feature wall, choose 24 × 30 in or larger. Use our View-on-Wall tool to see the true size on your own wall.' },
    { q: 'Which direction should a Tanjore painting face as per Vastu?', a: 'Hang deity paintings on the north-east, east or north wall, at eye level, so the family faces the deity while praying. Avoid walls shared with a bathroom, the space under a staircase, and the wall facing the bed.' },
    { q: 'How are Tanjore paintings shipped?', a: 'Every painting is shipped free and fully insured across India, packed in a custom wooden crate with foam corners. Delivery usually takes 5 to 7 days after dispatch, and tracking is shared on WhatsApp.' },
    { q: 'Do you offer EMI and cash on delivery?', a: 'Yes. You can pay by UPI, credit or debit card, no-cost EMI over 6 months, PayPal for international orders, or cash on delivery for orders up to ₹50,000.' },
    { q: 'What is the return policy?', a: 'Ready-to-ship paintings can be returned within 7 days in their original packing. Any damage in transit is replaced free; please record an unboxing video and contact us within 48 hours.' },
    { q: 'How do I care for a Tanjore painting?', a: 'Keep it away from direct sunlight, damp walls and kitchen steam, and dust the glass with a soft dry cloth. Never open the frame: the gold work is sealed to protect it.' },
    { q: 'Do you ship Tanjore paintings outside India?', a: 'Yes, we ship worldwide. International shipping is quoted on WhatsApp based on size and destination, and PayPal is accepted.' },
    { q: 'Can I order a custom Tanjore painting or portrait?', a: 'Yes. Share a photo and preferred size; our artisan sends a pencil sketch for approval within 5 days and completes the painting in 4 to 6 weeks.' },
  ],

  // Content pages. path -> page. type 'article' pages get Article schema and appear in the Learn centre.
  pages: {
    '/learn/what-is-tanjore-painting': {
      type: 'article', title: 'What is a Tanjore painting? History, materials and meaning',
      description: 'Tanjore (Thanjavur) painting explained: its origins in Thanjavur, the 22K gold foil and gesso relief technique, common deities, and how a painting is made.',
      updated: '2026-12-03',
      html: `<p class="lead"><b>A Tanjore painting is a classical South Indian painting from Thanjavur, Tamil Nadu, made on a wooden board with raised chalk-paste relief, 22K gold foil and semi-precious stones, usually depicting Hindu deities.</b> Thanjavur paintings are a registered Geographical Indication (GI) of Tamil Nadu.</p>
<h2>Where does Tanjore painting come from?</h2>
<p>The style developed in Thanjavur (Tanjore), the old capital of the Chola country, and flourished under the patronage of the Nayak and Maratha rulers of Thanjavur. Paintings were made for palaces, temples and household shrines, and the tradition is carried on today by artisan families in and around Thanjavur.</p>
<h2>What materials are used?</h2>
<ul><li><b>Base:</b> a seasoned wooden board with cloth pasted over it.</li><li><b>Relief (gesso):</b> a paste of chalk powder and gum, built up by hand to raise crowns, jewellery and arches.</li><li><b>Gold:</b> 22K gold foil pressed onto the relief work.</li><li><b>Stones:</b> Jaipur semi-precious stones and glass gems set into the relief.</li><li><b>Colours:</b> rich reds, greens and blues, traditionally from natural pigments.</li></ul>
<h2>How is a Tanjore painting made?</h2>
<ol><li>The board is prepared with cloth and a smooth chalk coating.</li><li>The artist draws the composition by hand.</li><li>Relief work is built up and left to dry.</li><li>Stones are set and 22K gold foil is applied.</li><li>The figures and background are painted, and the piece is framed.</li></ol>
<p>The whole process takes <b>3 to 6 weeks</b> for one painting.</p>
<h2>Which deities are painted?</h2>
<p>The most common subjects are <a href="/shop/krishna">Krishna</a>, <a href="/shop/ganesha">Ganesha</a>, <a href="/shop/lakshmi">Lakshmi</a>, <a href="/shop/balaji">Balaji</a>, <a href="/shop/murugan">Murugan</a>, <a href="/shop/shiva-parvati">Shiva-Parvati</a> and the <a href="/shop/ram-darbar">Ram Darbar</a>. Figures are shown with rounded faces, large eyes and richly ornamented clothing, framed by an arch (prabhavali) or curtains.</p>`,
    },
    '/learn/how-to-spot-a-real-tanjore-painting': {
      type: 'article', title: 'How to spot a real Tanjore painting: 5 checks',
      description: 'Five simple checks to tell a genuine handmade Tanjore painting from a print: raised relief, 22K gold foil, wooden base, hand-set stones and a verifiable certificate.',
      updated: '2026-12-03',
      html: `<p class="lead"><b>A real Tanjore painting has raised 3D relief, genuine 22K gold foil, a wooden base, hand-set stones and an artisan certificate.</b> Prints and imitations fail at least one of these checks.</p>
<h2>1. Is the relief raised?</h2><p>Run a finger over the crown and jewellery (through the glass, view it at an angle). Genuine pieces have chalk-paste relief that stands out from the surface; prints are flat.</p>
<h2>2. Is the gold 22K foil?</h2><p>22K gold foil has a soft, warm glow and does not tarnish. Imitation foil looks brassy or greenish and fades within a few years.</p>
<h2>3. Is the base wood?</h2><p>Traditional paintings are made on seasoned wooden boards covered with cloth. Hardboard or paper bases are a sign of a shortcut.</p>
<h2>4. Are the stones set by hand?</h2><p>Jaipur stones are pressed into the wet relief by hand, so their spacing is slightly irregular. Perfectly uniform stuck-on stones suggest mass production.</p>
<h2>5. Is there a certificate?</h2><p>A genuine piece comes with the artisan's name. Every Thanjai Gold painting has a QR certificate you can <a href="/verify">verify online</a>.</p>`,
    },
    '/learn/tanjore-painting-size-guide': {
      type: 'article', title: 'Tanjore painting size guide: which size for your wall?',
      description: 'Pick the right Tanjore painting size: 12×15 in for pooja shelves, 18×24 in for pooja-room walls, 24×30 in for living rooms, plus framed sizes and hanging height.',
      updated: '2026-12-03',
      html: `<p class="lead"><b>Choose 12 × 15 in for a pooja shelf, 18 × 24 in for a pooja-room wall, and 24 × 30 in or larger for a living-room feature wall.</b> Frames add about 2 in on each side.</p>
<table class="tiers"><tr><th>Artwork size</th><th>Framed size (approx.)</th><th>Best for</th></tr>
<tr><td>12 × 15 in</td><td>16 × 19 in</td><td>Pooja shelf, mandir, gifting</td></tr>
<tr><td>18 × 24 in</td><td>22 × 28 in</td><td>Pooja-room wall, entrance (most popular)</td></tr>
<tr><td>24 × 30 in</td><td>28 × 34 in</td><td>Living-room feature wall</td></tr></table>
<h2>How high should I hang it?</h2><p>Hang the centre of the painting at about 57 to 60 in (145 to 152 cm) from the floor, or at eye level when seated if it is in a pooja room where you sit to pray.</p>
<h2>How wide should the wall be?</h2><p>A painting looks balanced when it covers roughly half to two-thirds of the width of the wall or furniture below it.</p>
<p>Not sure? Try our <a href="/wall">View-on-Wall tool</a>: upload a photo of your wall and see each size at true scale.</p>`,
    },
    '/learn/vastu-placement-guide': {
      type: 'article', title: 'Vastu guide: where to place a Tanjore painting at home',
      description: 'Vastu placement for Tanjore paintings: the best directions for Ganesha, Krishna, Lakshmi, Balaji and Ram Darbar, hanging height and walls to avoid.',
      updated: '2026-12-03',
      html: `<p class="lead"><b>Place deity Tanjore paintings on the north-east, east or north wall, at eye level, so the family faces the deity while praying.</b></p>
<h2>Which direction for which deity?</h2>
<ul><li><b>North-east (Ishanya):</b> the most auspicious direction, ideal for <a href="/shop/ganesha">Ganesha</a>, <a href="/shop/krishna">Krishna</a> and <a href="/shop/balaji">Balaji</a>.</li><li><b>North:</b> <a href="/shop/lakshmi">Lakshmi</a> and Kubera for prosperity.</li><li><b>East:</b> the <a href="/shop/ram-darbar">Ram Darbar</a> and family deities in the living room.</li><li><b>Entrance:</b> Ganesha just inside the main door, facing inwards.</li></ul>
<h2>Which walls should I avoid?</h2>
<ul><li>Walls shared with a bathroom.</li><li>The space under a staircase.</li><li>The bedroom wall facing the bed.</li></ul>
<p class="muted">This is general guidance; please follow your family's traditions.</p>`,
    },
    '/learn/caring-for-gold-foil': {
      type: 'article', title: 'How to care for a Tanjore painting and its gold foil',
      description: 'Simple care steps that keep a Tanjore painting\'s 22K gold foil glowing for generations: placement, cleaning, humidity and framing.',
      updated: '2026-12-03',
      html: `<p class="lead"><b>Keep a Tanjore painting out of direct sunlight and damp, dust only the glass with a dry cloth, and never open the frame.</b> With this care, 22K gold foil keeps its glow for generations.</p>
<h2>Where should I not hang it?</h2><ul><li>In direct sunlight, which fades the colours.</li><li>On damp or newly plastered walls.</li><li>Near kitchen steam or above a lamp.</li></ul>
<h2>How do I clean it?</h2><p>Dust the glass with a soft, dry cloth. Never spray cleaner directly on the frame; spray the cloth lightly instead.</p>
<h2>Should I open the frame?</h2><p>No. The gold work is sealed behind glass to protect it from dust and humidity.</p>`,
    },
    '/help/shipping': {
      type: 'help', title: 'Shipping & packing', description: 'Free, fully insured shipping across India in custom wooden crates. Ready pieces dispatch in 2 days; we also ship Tanjore paintings worldwide.',
      html: `<p class="lead"><b>We ship free across India, fully insured, in a custom wooden crate.</b></p><ul><li><b>Packing:</b> every painting travels in a custom wooden crate with foam corners and bubble wrap.</li><li><b>Dispatch:</b> ready pieces in 2 working days; made-to-order pieces in 18 to 28 days.</li><li><b>Transit:</b> typically 5 to 7 days within India. Tracking is shared on WhatsApp.</li><li><b>International:</b> we ship worldwide; shipping is quoted on WhatsApp.</li></ul>`,
    },
    '/help/returns': {
      type: 'help', title: 'Returns & damage policy', description: '7-day easy returns on ready-to-ship Tanjore paintings, and free replacement for any damage in transit.',
      html: `<p class="lead"><b>Ready-to-ship paintings can be returned within 7 days, and transit damage is replaced free.</b></p><ul><li>Return in the original packing within 7 days of delivery.</li><li>For transit damage, record a short unboxing video and message us within 48 hours.</li><li>Custom portraits and made-to-order sizes can't be returned, but are covered against damage.</li><li>Refunds are processed within 5 to 7 working days of pickup.</li></ul>`,
    },
    '/contact': {
      type: 'help', title: 'Contact us', description: 'Talk to a Thanjai Gold art advisor on WhatsApp from 9am to 9pm, every day, for help choosing a Tanjore painting.',
      html: `<p class="lead"><b>The fastest way to reach us is WhatsApp. Our art advisors reply from 9am to 9pm, every day.</b></p><h2>What can our advisors help with?</h2><ul><li>Choosing the right deity and size for your pooja room or living room</li><li>Vastu placement and hanging height</li><li>Custom portraits and corporate orders</li><li>Order status, delivery and returns</li></ul><p>We speak English, Tamil and Hindi.</p><h2>Where are we?</h2><p>[Studio address], Thanjavur, Tamil Nadu [PIN]<br>[Email] · [Phone]</p>`,
    },
    '/about': {
      type: 'help', title: 'About Thanjai Gold', description: 'Thanjai Gold sells authentic, GI-tagged Tanjore paintings handmade by artisan families in Thanjavur, finished in 22K gold foil and shipped with a QR certificate.',
      html: `<p class="lead"><b>Thanjai Gold is a Thanjavur-based studio that sells authentic Tanjore paintings made by hand by GI-registered artisan families, finished in 22K gold foil and shipped across India and worldwide.</b></p>
<h2>What makes us different?</h2><ul><li><b>Made in Thanjavur</b> by artisan families who have practised the craft for generations.</li><li><b>22K gold foil</b> and Jaipur stones on every piece.</li><li><b>QR certificate</b> on every painting, linking to the artisan and the making video.</li><li><b>Free insured shipping</b> in wooden crates, 7-day returns and free damage replacement.</li><li><b>Art advisors on WhatsApp</b> to help with size, deity and Vastu placement.</li></ul>
<p>Meet <a href="/artisans">our artisans</a> or read <a href="/learn/what-is-tanjore-painting">what a Tanjore painting is</a>.</p>`,
    },
  },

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
