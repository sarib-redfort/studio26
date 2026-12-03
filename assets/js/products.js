/* ==========================================================
   PRODUCT CATALOGUE — PLACEHOLDER products. Replace with real ones.
   (Temporary: once the admin panel is built, products are managed there.)

   Fields:
     id          unique, lowercase, no spaces (used in URL: product.html?id=...)
     name        product name
     category    must match one of CATEGORIES below
     short       one-line summary (cards)
     description full text (product page)
     details     list of lines (material, care, etc.)
     sizes       [{ label: "Small", dims: "20 × 12 cm", price: 24 }, ...]
                 → customer picks a size, price follows the size.
                 One size only? Use a single entry.
     colours     list of colour options ([] = no choice)
     images      [] = site looks for assets/img/products/<id>-1.jpg, -2.jpg, -3.jpg
                 or list your own paths. Missing file → placeholder.
     inStock     true / false
     featured    true = shown on home page
   ========================================================== */
window.CATEGORIES = [
  { name: "Trays",             intro: "Hand-poured trays for the vanity, the hallway and the coffee table." },
  { name: "Bowls",             intro: "Catch-all and decorative bowls with a soft stone finish." },
  { name: "Matching sets",     intro: "Pieces designed to sit together — same tone, same finish." },
  { name: "Gift sets",         intro: "Ready-to-give boxes, wrapped by hand." },
  { name: "Other home décor",  intro: "Candle holders, vases and small objects for every shelf." }
];

window.PRODUCTS = [
  /* ---------- Trays ---------- */
  {
    id: "oval-terrazzo-tray", name: "Oval Terrazzo Tray", category: "Trays",
    short: "Oval tray with scattered terrazzo chips.",
    description: "A smooth oval tray hand-cast in Jesmonite with scattered terrazzo chips. Use it for jewellery, perfume or keys. Chip placement and tone vary on every piece.",
    details: ["Material: Jesmonite, sealed", "Care: wipe with a damp cloth"],
    sizes: [{ label: "Small", dims: "20 × 12 cm", price: 24 }, { label: "Large", dims: "28 × 17 cm", price: 34 }],
    colours: ["Champagne", "Chocolate terrazzo", "Cream"],
    images: [], inStock: true, featured: true
  },
  {
    id: "rectangular-vanity-tray", name: "Rectangular Vanity Tray", category: "Trays",
    short: "Clean-lined tray with a raised rim.",
    description: "A minimal rectangular tray with soft corners and a raised rim — made for the bathroom shelf or dressing table.",
    details: ["Material: Jesmonite, sealed", "Care: wipe with a damp cloth"],
    sizes: [{ label: "Small", dims: "18 × 10 cm", price: 22 }, { label: "Medium", dims: "24 × 14 cm", price: 28 }, { label: "Large", dims: "32 × 18 cm", price: 36 }],
    colours: ["Champagne", "Chocolate", "Speckled cream"],
    images: [], inStock: true, featured: false
  },
  {
    id: "round-catchall-tray", name: "Round Catch-all Tray", category: "Trays",
    short: "Small round dish for rings and earrings.",
    description: "A small round tray with a gentle curve — the everyday home for rings, earrings and small things.",
    details: ["Material: Jesmonite, sealed"],
    sizes: [{ label: "One size", dims: "Ø 12 cm", price: 16 }],
    colours: ["Champagne", "Chocolate"],
    images: [], inStock: true, featured: false
  },

  /* ---------- Bowls ---------- */
  {
    id: "ribbed-bowl", name: "Ribbed Bowl", category: "Bowls",
    short: "Sculptural ribbed bowl.",
    description: "A ribbed bowl with a heavy base and a soft matte finish. Decorative — not for food.",
    details: ["Material: Jesmonite, sealed", "Decorative use only"],
    sizes: [{ label: "Small", dims: "Ø 12 cm", price: 18 }, { label: "Large", dims: "Ø 18 cm", price: 28 }],
    colours: ["Champagne", "Chocolate"],
    images: [], inStock: true, featured: true
  },
  {
    id: "pebble-bowl", name: "Pebble Bowl", category: "Bowls",
    short: "Organic, pebble-shaped bowl.",
    description: "An organic, slightly asymmetric bowl inspired by river stones.",
    details: ["Material: Jesmonite, sealed", "Decorative use only"],
    sizes: [{ label: "One size", dims: "15 × 12 cm", price: 22 }],
    colours: ["Sand", "Mocha"],
    images: [], inStock: true, featured: false
  },

  /* ---------- Matching sets ---------- */
  {
    id: "vanity-set", name: "Vanity Set", category: "Matching sets",
    short: "Tray, dish and holder in one tone.",
    description: "A matching trio: rectangular tray, small round dish and a cotton-pad holder — all poured in the same batch so the tones match.",
    details: ["Includes: tray 24 × 14 cm, dish Ø 10 cm, holder Ø 8 cm", "Material: Jesmonite, sealed"],
    sizes: [{ label: "Set of 3", dims: "", price: 54 }],
    colours: ["Champagne", "Chocolate"],
    images: [], inStock: true, featured: true
  },
  {
    id: "coaster-set", name: "Coaster Set", category: "Matching sets",
    short: "Round coasters with cork base.",
    description: "Round coasters with a cork base to protect your table, sealed for hot and cold drinks.",
    details: ["Ø 10 cm each", "Material: Jesmonite, cork base, sealed"],
    sizes: [{ label: "Set of 2", dims: "", price: 15 }, { label: "Set of 4", dims: "", price: 26 }],
    colours: ["Champagne", "Chocolate", "Mixed"],
    images: [], inStock: true, featured: false
  },

  /* ---------- Gift sets ---------- */
  {
    id: "gift-box-tray-coasters", name: "Gift Box — Tray & Coasters", category: "Gift sets",
    short: "Small tray and two coasters, gift-wrapped.",
    description: "A ready-to-give box with a small oval tray and two coasters, wrapped in tissue paper with a handwritten card.",
    details: ["Includes: oval tray (S) + 2 coasters", "Gift-wrapped with a card"],
    sizes: [{ label: "One size", dims: "", price: 42 }],
    colours: ["Champagne", "Chocolate"],
    images: [], inStock: true, featured: false
  },
  {
    id: "gift-box-bowl-holder", name: "Gift Box — Bowl & Candle Holder", category: "Gift sets",
    short: "Mini bowl and candle holder, gift-wrapped.",
    description: "A small ribbed bowl and a matching candle holder, packed in a gift box with a handwritten card.",
    details: ["Includes: ribbed bowl (S) + candle holder", "Gift-wrapped with a card"],
    sizes: [{ label: "One size", dims: "", price: 36 }],
    colours: ["Champagne", "Chocolate"],
    images: [], inStock: true, featured: true
  },

  /* ---------- Other home décor ---------- */
  {
    id: "ribbed-candle-holder", name: "Ribbed Candle Holder", category: "Other home décor",
    short: "Holder for standard dinner candles.",
    description: "A sculptural ribbed holder for standard 2.2 cm dinner candles, with a heavy base for stability.",
    details: ["Fits 2.2 cm dinner candles", "Material: Jesmonite, sealed", "Never leave burning candles unattended"],
    sizes: [{ label: "One size", dims: "Ø 8 cm, h 6 cm", price: 18 }],
    colours: ["Champagne", "Chocolate"],
    images: [], inStock: true, featured: false
  },
  {
    id: "arch-vase", name: "Arch Vase", category: "Other home décor",
    short: "Arch-shaped vase for dried flowers.",
    description: "A minimal arch vase for dried flowers and pampas. Not waterproof — dried stems only.",
    details: ["Material: Jesmonite", "Dried flowers only"],
    sizes: [{ label: "Small", dims: "14 × 11 cm", price: 28 }, { label: "Large", dims: "20 × 16 cm", price: 38 }],
    colours: ["Champagne", "Caramel"],
    images: [], inStock: true, featured: false
  },
  {
    id: "wave-bookends", name: "Wave Bookends", category: "Other home décor",
    short: "A pair of weighted bookends.",
    description: "Two weighted bookends with a soft wave profile. Felt pads protect shelves.",
    details: ["14 × 10 × 6 cm each", "Material: Jesmonite, felt pads"],
    sizes: [{ label: "Pair", dims: "", price: 45 }],
    colours: ["Sand", "Espresso"],
    images: [], inStock: false, featured: false
  }
];
