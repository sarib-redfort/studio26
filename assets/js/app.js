/* ==========================================================
   Studio 26 — shop logic: rendering, cart, drawer, checkout.
   Animations live in motion.js.
   ========================================================== */
(function () {
  "use strict";

  const S = window.STORE;
  const PRODUCTS = window.PRODUCTS || [];
  const CATS = (window.CATEGORIES || []).map((c) => c.name);
  const CART_KEY = "studio26_cart_v2";

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat(S.locale, { style: "currency", currency: S.currency }).format(n);
  const pad = (n) => String(n).padStart(2, "0");
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const param = (k) => new URLSearchParams(location.search).get(k);
  const pdpUrl = (p) => `product.html?id=${encodeURIComponent(p.id)}`;
  const shopUrl = (c) => `shop.html?cat=${encodeURIComponent(c)}`;
  const catInfo = (name) => (window.CATEGORIES || []).find((c) => c.name === name) || { name, intro: "" };
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));

  /* ---------- pricing ---------- */
  const sizesOf = (p) => (p.sizes && p.sizes.length ? p.sizes : [{ label: "One size", dims: "", price: p.price || 0 }]);
  const sizeOf = (p, label) => sizesOf(p).find((s) => s.label === label);
  const minPrice = (p) => Math.min(...sizesOf(p).map((s) => s.price));
  const priceText = (p) => { const ps = sizesOf(p).map((s) => s.price); return Math.min(...ps) === Math.max(...ps) ? money(ps[0]) : `From ${money(Math.min(...ps))}`; };
  const sizeText = (s) => (s.label === "One size" && s.dims ? s.dims : s.label + (s.dims ? ` · ${s.dims}` : ""));

  /* ---------- delivery zones ---------- */
  const ZONES = S.shipping.zones;
  const COUNTRIES = [ZONES[0].countries[0], ...ZONES.flatMap((z) => z.countries).filter((c, i, a) => a.indexOf(c) === i && c !== ZONES[0].countries[0]).sort()];
  const zoneFor = (country) => ZONES.find((z) => z.countries.includes(country)) || ZONES[0];
  const feeFor = (zone, subtotal) => (!subtotal ? 0 : zone.freeFrom != null && subtotal >= zone.freeFrom ? 0 : zone.fee);
  const fromFee = () => Math.min(...ZONES.map((z) => z.fee));

  /* ==========================================================
     IMAGES + PLACEHOLDERS — a missing file is replaced by a drawn
     placeholder showing the expected filename.
     ========================================================== */
  const KIND = { "Trays": "tray", "Bowls": "bowl", "Matching sets": "set", "Gift sets": "gift", "Other home décor": "vase" };
  const TONES = [
    ["#EFE5D4", "#DCCBB0", "#8A6448", "#B89878"],
    ["#E6D8C1", "#CDB693", "#4E2F20", "#7C5640"],
    ["#F2EADD", "#E0D0B6", "#A27F62", "#C8AD8E"],
    ["#E2D2B8", "#C6AC86", "#3D2418", "#6A4532"]
  ];
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

  function ph(kind, label) {
    const [b1, b2, o1, o2] = TONES[hash(label) % TONES.length];
    const shapes = {
      tray: `<ellipse cx="400" cy="700" rx="230" ry="62" fill="${o1}"/><ellipse cx="400" cy="688" rx="206" ry="48" fill="${o2}"/><ellipse cx="400" cy="684" rx="190" ry="40" fill="${b1}" opacity=".55"/>`,
      bowl: `<path d="M230 600h340c0 80-70 120-170 120s-170-40-170-120z" fill="${o1}"/><ellipse cx="400" cy="600" rx="170" ry="34" fill="${o2}"/><ellipse cx="400" cy="602" rx="146" ry="24" fill="${b2}" opacity=".7"/>`,
      set: `<ellipse cx="350" cy="712" rx="200" ry="44" fill="${o1}"/><ellipse cx="350" cy="702" rx="180" ry="34" fill="${o2}"/><rect x="470" y="600" width="90" height="100" rx="16" fill="${o1}"/><rect x="470" y="600" width="90" height="20" rx="10" fill="${o2}"/><circle cx="300" cy="690" r="34" fill="${o1}"/><circle cx="300" cy="684" r="26" fill="${b1}" opacity=".6"/>`,
      gift: `<rect x="250" y="520" width="300" height="190" fill="${o1}"/><rect x="236" y="490" width="328" height="50" fill="${o2}"/><rect x="388" y="490" width="24" height="220" fill="${b1}" opacity=".85"/><path d="M400 490c-40-60-110-50-90-10 14 26 60 12 90 10zm0 0c40-60 110-50 90-10-14 26-60 12-90 10z" fill="none" stroke="${b1}" stroke-width="12"/>`,
      vase: `<path d="M300 710V500a100 100 0 0 1 200 0v210z" fill="${o1}"/><path d="M330 710V510a70 70 0 0 1 70-70" stroke="${o2}" stroke-width="10" fill="none" opacity=".6"/><path d="M380 420c-20-90-10-180 30-260M405 420c20-80 60-150 110-200M392 420c-50-70-110-110-170-130" stroke="${o2}" stroke-width="5" fill="none"/>`,
      room: `<path d="M250 760V330a150 150 0 0 1 300 0v430z" fill="${b2}" opacity=".7"/><rect x="200" y="740" width="400" height="30" fill="${o2}"/><path d="M340 740V640a60 60 0 0 1 120 0v100z" fill="${o1}"/><ellipse cx="540" cy="736" rx="70" ry="14" fill="${o1}"/>`,
      texture: Array.from({ length: 70 }, (_, k) => { const x = (k * 137 + hash(label)) % 800, y = (k * 251) % 1000, r = 6 + (k * 7) % 22; return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" transform="rotate(${k * 23} ${x} ${y})" fill="${[o1, o2, "#FCFAF6"][k % 3]}" opacity=".75"/>`; }).join("")
    };
    const floor = kind === "texture" ? "" : `<rect y="700" width="800" height="300" fill="${b2}" opacity=".55"/><ellipse cx="400" cy="716" rx="260" ry="30" fill="#2E1C13" opacity=".16" filter="url(#b)"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx=".25" cy=".15" r="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></radialGradient><filter id="b"><feGaussianBlur stdDeviation="14"/></filter><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .18 0 0 0 0 .11 0 0 0 0 .07 0 0 0 .2 0"/></filter></defs><rect width="800" height="1000" fill="url(#g)"/>${floor}${shapes[kind] || shapes.room}<rect width="800" height="1000" filter="url(#n)"/><text x="32" y="968" font-family="monospace" font-size="20" fill="#2E1C13" opacity=".38">${esc(label)}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function fixImg(img) {
    if (img.dataset.phDone || img.src.startsWith("data:")) return;
    if (img.dataset.optional) {           // optional gallery photo missing → drop its slot (+ mobile dot)
      const fr = img.closest(".frame"), gal = fr && fr.parentElement;
      if (fr && gal) { const i = Array.from(gal.children).indexOf(fr); fr.remove(); document.querySelectorAll(".pdp-dots i")[i]?.remove(); }
      return;
    }
    img.dataset.phDone = "1"; img.classList.add("is-ph");
    img.src = ph(img.dataset.ph || "room", (img.getAttribute("src") || "").split("/").pop());
  }
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG") fixImg(e.target); }, true);
  const scanImgs = () => $$("img").forEach((i) => { if (i.complete && i.naturalWidth === 0) fixImg(i); });

  const productImgs = (p) => (p.images && p.images.length ? p.images : [1, 2, 3].map((n) => `assets/img/products/${p.id}-${n}.jpg`));
  const pImg = (p, n = 0, cls = "", lazy = true) => { const l = productImgs(p); return `<img src="${esc(l[n % l.length])}" alt="${n ? "" : esc(p.name)}" data-ph="${KIND[p.category] || "room"}"${cls ? ` class="${cls}"` : ""}${lazy ? ' loading="lazy"' : ""}>`; };

  /* ==========================================================
     CART — line: { id, size, colour, qty }
     ========================================================== */
  const Cart = {
    read() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } },
    write(items) { try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {} syncCount(); },
    lines() {
      return this.read().map((l, i) => {
        const product = byId(l.id), size = product && sizeOf(product, l.size);
        return product && size ? { ...l, i, product, sizeObj: size, price: size.price } : null;
      }).filter(Boolean);
    },
    add(id, size, colour, qty) {
      const items = this.read();
      const hit = items.find((l) => l.id === id && l.size === size && l.colour === colour);
      if (hit) hit.qty = Math.min(hit.qty + qty, 20); else items.push({ id, size, colour, qty });
      this.write(items);
    },
    setQty(i, qty) { const it = this.read(); if (!it[i]) return; it[i].qty = Math.max(1, Math.min(qty, 20)); this.write(it); },
    remove(i) { const it = this.read(); it.splice(i, 1); this.write(it); },
    clear() { this.write([]); },
    count() { return this.lines().reduce((n, l) => n + l.qty, 0); },
    subtotal() { return this.lines().reduce((s, l) => s + l.price * l.qty, 0); }
  };
  function syncCount() { $$("[data-cart-count]").forEach((el) => (el.textContent = Cart.count())); }
  const lineOpts = (l) => [sizesOf(l.product).length > 1 || l.size !== "One size" ? l.size : "", l.colour].filter(Boolean).join(" · ");

  function toast(msg) {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ==========================================================
     CHROME
     ========================================================== */
  const logoHtml = () => (S.logo ? `<img src="${esc(S.logo)}" alt="${esc(S.name)}">` : `Studio&nbsp;<i>26</i>`);

  function renderChrome() {
    const page = document.body.dataset.page;
    const cur = (k) => (k === page ? ' aria-current="page"' : "");

    const h = $("#site-header");
    if (h) h.innerHTML = `
      <div class="hdr wrap">
        <nav class="left" aria-label="Main">
          <button class="menu-btn label" aria-expanded="false" aria-controls="mmenu">Menu</button>
          <a href="shop.html"${cur("shop")}>Shop</a>
          <a href="about.html"${cur("about")}>About</a>
          <a href="contact.html"${cur("contact")}>Contact</a>
        </nav>
        <a href="index.html" class="logo" aria-label="${esc(S.name)} home">${logoHtml()}</a>
        <nav class="right">
          <a href="shop.html?cat=${encodeURIComponent("Gift sets")}">Gift sets</a>
          <button data-open-cart aria-label="Open cart">Cart (<span data-cart-count>0</span>)</button>
        </nav>
      </div>`;

    document.body.insertAdjacentHTML("beforeend", `
      <div class="mmenu" id="mmenu" aria-hidden="true" data-lenis-prevent>
        <nav class="mm-list" aria-label="Menu">
          <a class="mm-link" href="index.html"${cur("home")}><span>Home</span><i aria-hidden="true">→</i></a>
          <a class="mm-link" href="shop.html"${cur("shop")}><span>Shop all</span><i aria-hidden="true">→</i></a>
        </nav>
        <section class="mm-cats" aria-label="Categories">
          <span class="mm-head">Categories</span>
          <div class="mm-cat-row">${CATS.map((c) => `
            <a class="mm-cat" href="${shopUrl(c)}"><span class="mm-cat-img"><img src="assets/img/site/category-${slug(c)}.jpg" alt="" data-ph="${KIND[c] || "room"}" loading="lazy"></span><span>${esc(c)}</span></a>`).join("")}
          </div>
        </section>
        <nav class="mm-list" aria-label="Information">
          <a class="mm-link" href="about.html"${cur("about")}><span>About</span><i aria-hidden="true">→</i></a>
          <a class="mm-link" href="contact.html"${cur("contact")}><span>Contact</span><i aria-hidden="true">→</i></a>
          <a class="mm-link" href="about.html#delivery"><span>Delivery &amp; returns</span><i aria-hidden="true">→</i></a>
        </nav>
        <a class="mm-promo" href="${shopUrl("Gift sets")}">
          <span class="mm-promo-img"><img src="assets/img/site/gift.jpg" alt="" data-ph="gift" loading="lazy"></span>
          <span class="mm-promo-txt"><span class="mm-head">Gift sets</span><b>A gift that lasts</b><span class="muted">Ready-to-give boxes →</span></span>
        </a>
        <div class="mm-foot">
          <a class="btn block" href="shop.html">Shop the collection</a>
          <div class="mm-contact"><a href="mailto:${esc(S.email)}">${esc(S.email)}</a><a href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a></div>
        </div>
      </div>
      <div class="drawer-veil" data-close-cart></div>
      <aside class="drawer" aria-label="Cart" aria-hidden="true">
        <div class="drawer-head"><h2 class="h3">Your cart <sup class="num">(<span data-cart-count>0</span>)</sup></h2><button class="label" data-close-cart>Close</button></div>
        <div class="drawer-body" data-lenis-prevent></div>
        <div class="drawer-foot"></div>
      </aside>`);

    const mbtn = $(".menu-btn"), mm = $("#mmenu");
    mbtn?.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      mbtn.setAttribute("aria-expanded", open); mm.setAttribute("aria-hidden", !open);
      mbtn.textContent = open ? "Close" : "Menu";
      emit(open ? "lock" : "unlock");
    });
    $$("#mmenu a").forEach((a) => a.addEventListener("click", () => {
      document.body.classList.remove("menu-open"); mm.setAttribute("aria-hidden", "true");
      if (mbtn) { mbtn.textContent = "Menu"; mbtn.setAttribute("aria-expanded", "false"); }
      emit("unlock");
    }));

    const f = $("#site-footer");
    if (f) f.innerHTML = `
      <div class="wrap">
        <div class="f-top">
          <div class="f-brand"><img class="f-logo" src="assets/img/brand/logo-full-light.png" alt="${esc(S.name)} — Handcrafted with love"><p class="muted" style="max-width:34ch;color:rgba(252,250,246,.6)">Jesmonite home décor, poured by hand in small batches in Lithuania.</p></div>
          <div><h4 class="label">Shop</h4><ul>${CATS.map((c) => `<li><a class="ulink hlink" href="${shopUrl(c)}">${esc(c)}</a></li>`).join("")}</ul></div>
          <div><h4 class="label">Help</h4><ul><li><a class="ulink hlink" href="about.html">About</a></li><li><a class="ulink hlink" href="about.html#delivery">Delivery</a></li><li><a class="ulink hlink" href="about.html#care">Care guide</a></li><li><a class="ulink hlink" href="about.html#returns">Returns</a></li></ul></div>
          <div><h4 class="label">Contact</h4><ul><li><a class="ulink hlink" href="mailto:${esc(S.email)}">${esc(S.email)}</a></li><li>${esc(S.phone)}</li><li><a class="ulink hlink" href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a></li></ul></div>
        </div>
      </div>
      <div class="f-word" aria-hidden="true">Handcrafted <em>with love</em></div>
      <div class="wrap f-bot label"><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>Handmade in Lithuania</span><span>${esc(S.domain)}</span></div>`;

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-open-cart]")) { e.preventDefault(); openDrawer(); }
      else if (e.target.closest("[data-close-cart]")) closeDrawer();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
    syncCount();
  }

  /* ---------- drawer ---------- */
  function drawDrawer() {
    const body = $(".drawer-body"), foot = $(".drawer-foot");
    if (!body) return;
    const lines = Cart.lines();
    if (!lines.length) {
      body.innerHTML = `<div class="drawer-empty"><p class="h3">Your cart is empty</p><a class="btn" href="shop.html">Explore the shop</a></div>`;
      foot.innerHTML = ""; foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = lines.map((l) => `
      <div class="dline">
        <a class="frame" href="${pdpUrl(l.product)}">${pImg(l.product, 0, "", false)}</a>
        <div>
          <h4><a href="${pdpUrl(l.product)}">${esc(l.product.name)}</a></h4>
          <div class="opts">${esc(lineOpts(l))}</div>
          <div class="stepper"><button data-q="${l.i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-q="${l.i}" data-d="1" aria-label="Increase">+</button></div>
        </div>
        <div class="side"><span>${money(l.price * l.qty)}</span><button class="rm" data-rm="${l.i}">Remove</button></div>
      </div>`).join("");
    foot.innerHTML = `
      <div class="row tot"><span>Subtotal</span><span>${money(Cart.subtotal())}</span></div>
      <p class="muted" style="margin:0 0 6px;font-size:.84rem">Delivery from ${money(fromFee())} — calculated at checkout by country.</p>
      <a class="btn block" href="checkout.html">Checkout</a>
      <a class="ulink label" style="justify-self:center" href="cart.html">View cart</a>`;
  }
  function openDrawer() { drawDrawer(); document.body.classList.add("drawer-open"); $(".drawer")?.setAttribute("aria-hidden", "false"); emit("lock"); }
  function closeDrawer() { if (!document.body.classList.contains("drawer-open")) return; document.body.classList.remove("drawer-open"); $(".drawer")?.setAttribute("aria-hidden", "true"); emit("unlock"); }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q],[data-rm]");
    if (!b) return;
    if (b.dataset.rm != null) Cart.remove(+b.dataset.rm);
    else { const it = Cart.read()[+b.dataset.q]; if (it) Cart.setQty(+b.dataset.q, it.qty + +b.dataset.d); }
    drawDrawer();
    if (document.body.dataset.page === "cart") pages.cart();
  });

  function addToCart(p, size, colour, qty) { Cart.add(p.id, size, colour, qty); openDrawer(); }

  /* ---------- product card ---------- */
  const card = (p) => `
    <div class="pcard" data-reveal>
      <div class="mw">
        <a class="media" href="${pdpUrl(p)}" aria-label="${esc(p.name)}">${pImg(p, 0)}${pImg(p, 1, "alt")}${p.inStock ? "" : '<span class="badge label">Sold out</span>'}</a>
        ${p.inStock ? (sizesOf(p).length > 1 ? `<a class="quick quick-link" href="${pdpUrl(p)}">Choose size</a>` : `<button class="quick" data-quick="${esc(p.id)}">Quick add +</button>`) : ""}
      </div>
      <a class="meta" href="${pdpUrl(p)}"><h3>${esc(p.name)}</h3><span class="price">${priceText(p)}</span></a>
      <p class="facts">${[sizesOf(p).length > 1 ? `${sizesOf(p).length} sizes` : "", p.colours.length > 1 ? `${p.colours.length} colours` : ""].filter(Boolean).join("<i></i>") || esc(p.category)}</p>
    </div>`;
  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-quick]"); if (!q) return;
    const p = byId(q.dataset.quick); if (!p) return;
    addToCart(p, sizesOf(p)[0].label, p.colours[0] || "", 1);
  });

  /* ---------- summary ---------- */
  function summary(mode, country) {
    const sub = Cart.subtotal();
    const zone = country ? zoneFor(country) : null;
    const ship = zone ? feeFor(zone, sub) : null;
    const left = zone && zone.freeFrom != null && sub < zone.freeFrom ? zone.freeFrom - sub : 0;
    return `
      <aside class="summary">
        <h2 class="h3">Summary</h2>
        ${mode === "checkout" ? `<ul class="mini">${Cart.lines().map((l) => `<li><div class="frame">${pImg(l.product, 0, "", false)}</div><div><b>${esc(l.product.name)}</b><small>${l.qty} × ${money(l.price)}${lineOpts(l) ? ` · ${esc(lineOpts(l))}` : ""}</small></div><span>${money(l.price * l.qty)}</span></li>`).join("")}</ul>` : ""}
        <dl>
          <div><dt>Subtotal</dt><dd>${money(sub)}</dd></div>
          <div><dt>Delivery${zone ? ` · ${esc(country)}` : ""}</dt><dd>${zone ? (ship ? money(ship) : "Free") : `From ${money(fromFee())}`}</dd></div>
          <div class="tot"><dt>Total</dt><dd>${money(sub + (ship || 0))}</dd></div>
        </dl>
        ${left ? `<p class="note">Add ${money(left)} more for free delivery.</p>` : ""}
        ${mode === "cart" ? `<p class="muted" style="font-size:.84rem;margin:10px 0 0">Delivery is calculated at checkout by country.</p><a class="btn block" href="checkout.html">Checkout</a><a class="ulink label" href="shop.html">Continue shopping</a>` : ""}
      </aside>`;
  }
  const emptyBlock = (t) => `<div class="empty"><h1 class="h1">${t}</h1><a class="btn" href="shop.html">Explore the shop</a></div>`;

  /* ==========================================================
     PAGES
     ========================================================== */
  const pages = {
    home() {
      const featured = PRODUCTS.filter((p) => p.featured && p.inStock);
      const countries = new Set(ZONES.flatMap((z) => z.countries)).size;

      // hero stats + mini card (all derived from data)
      const st = $("#hero-stats");
      if (st) st.innerHTML = `<div><b>${pad(PRODUCTS.length)}</b><span class="label muted">Pieces</span></div><div><b>${pad(CATS.length)}</b><span class="label muted">Categories</span></div><div><b>${countries}</b><span class="label muted">Countries</span></div>`;
      const hc = $("#hero-card"), hp = featured[0];
      if (hc && hp) { hc.href = pdpUrl(hp); hc.innerHTML = `<div class="frame">${pImg(hp, 0, "", false)}</div><div><span class="label muted">Featured</span><b>${esc(hp.name)}</b><span class="muted" style="font-size:.84rem">${priceText(hp)}</span></div><span class="arrow">→</span>`; }

      // bento categories
      const bento = $("#bento");
      if (bento) bento.innerHTML = CATS.map((c) => {
        const n = PRODUCTS.filter((p) => p.category === c).length;
        const from = PRODUCTS.filter((p) => p.category === c).map(minPrice);
        return `<a class="tile" href="${shopUrl(c)}" data-reveal>
          <div class="frame"><img src="assets/img/site/category-${slug(c)}.jpg" alt="${esc(c)}" data-ph="${KIND[c] || "room"}" loading="lazy"></div>
          <span class="tile-go" aria-hidden="true">→</span>
          <div class="tile-cap"><div><span class="label"><span class="tc-n">${pad(n)} pieces${from.length ? " · " : ""}</span>${from.length ? `from ${money(Math.min(...from))}` : ""}</span><span class="h3">${esc(c)}</span></div></div>
        </a>`;
      }).join("");

      // spotlight: 1 large + 4 small
      const spot = $("#spot");
      if (spot && featured.length) {
        const m = featured[0], ms = sizesOf(m);
        const rest = featured.slice(1).concat(PRODUCTS.filter((p) => !featured.includes(p) && p.inStock)).slice(0, 4);
        spot.innerHTML = `
          <a class="spot-main" href="${pdpUrl(m)}" data-reveal>
            <div class="frame">${pImg(m, 0)}</div>
            <span class="spot-flag label">Featured</span>
            <div class="spot-info">
              <div><span class="label muted">${esc(m.category)}</span><h3 class="h2">${esc(m.name)}</h3>
                <div class="opts">${ms.length > 1 ? ms.map((s) => `<span>${esc(s.label)}</span>`).join("") : ""}${m.colours.map((c) => `<span>${esc(c)}</span>`).join("")}</div></div>
              <div><div class="price">${priceText(m)}</div><span class="btn">View piece</span></div>
            </div>
          </a>
          <div class="spot-grid">${rest.map(card).join("")}</div>`;
      }

      // gift list
      const gl = $("#gift-list");
      const gifts = PRODUCTS.filter((p) => p.category === "Gift sets").slice(0, 3);
      if (gl) { gl.innerHTML = gifts.map((p) => `<a href="${pdpUrl(p)}"><div class="frame">${pImg(p, 0)}</div><div><b>${esc(p.name)}</b><span class="muted" style="font-size:.82rem">${priceText(p)}</span></div><span>→</span></a>`).join(""); gl.hidden = !gifts.length; }
    },

    shop() {
      const grid = $("#grid"), chips = $("#filters"), sort = $("#sort"), count = $("#count"), intro = $("#cat-intro");
      let cat = param("cat"); if (!CATS.includes(cat)) cat = "All";
      // photo tabs: round category image + name + count ("All" uses the brand mark)
      chips.innerHTML = ["All", ...CATS].map((c) => {
        const n = c === "All" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c).length;
        const img = c === "All"
          ? `<span class="ctab-img all"><img src="assets/img/brand/logo-mark.png" alt=""></span>`
          : `<span class="ctab-img"><img src="assets/img/site/category-${slug(c)}.jpg" alt="" data-ph="${KIND[c] || "room"}" loading="lazy"></span>`;
        return `<button class="ctab" data-cat="${esc(c)}" aria-pressed="false">${img}<span class="ctab-name">${c === "All" ? "Shop all" : esc(c)}</span><span class="ctab-count">${n} ${n === 1 ? "piece" : "pieces"}</span></button>`;
      }).join("");
      function draw(first) {
        let list = PRODUCTS.filter((p) => cat === "All" || p.category === cat);
        if (sort.value === "low") list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
        if (sort.value === "high") list = [...list].sort((a, b) => minPrice(b) - minPrice(a));
        grid.innerHTML = list.length ? list.map(card).join("") : '<p class="muted">No pieces in this category yet.</p>';
        count.textContent = `${pad(list.length)} pieces`;
        intro.textContent = cat === "All" ? "" : catInfo(cat).intro;
        intro.hidden = cat === "All";
        $("#shop-title").innerHTML = cat === "All" ? "The <em>Shop</em>" : esc(cat);
        $$(".ctab", chips).forEach((b) => { const on = b.dataset.cat === cat; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        scanImgs();
        if (!first) emit("app:rerender", grid);
      }
      chips.addEventListener("click", (e) => {
        const b = e.target.closest(".ctab"); if (!b) return;
        cat = b.dataset.cat;
        history.replaceState(null, "", cat === "All" ? "shop.html" : shopUrl(cat));
        draw();
      });
      sort.addEventListener("change", () => draw());
      draw(true);
    },

    product() {
      const root = $("#product");
      const p = byId(param("id"));
      if (!p) { root.innerHTML = `<div class="wrap" style="padding-top:var(--header-h)">${emptyBlock("Piece not found")}</div>`; return; }
      document.title = `${p.name} — ${S.name}`;
      const imgs = productImgs(p), sizes = sizesOf(p);
      const showSizes = sizes.length > 1 || sizes[0].label !== "One size";
      const related = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category).concat(PRODUCTS.filter((x) => x.id !== p.id && x.category !== p.category)).slice(0, 4);
      root.innerHTML = `
        <section class="pdp wrap">
          <div class="pdp-left">
            <div class="pdp-gal" id="gal">${imgs.map((_, i) => `<div class="frame">${pImg(p, i, "", i > 0).replace("<img ", i >= 2 && !(p.images && p.images.length) ? '<img data-optional="1" ' : "<img ")}</div>`).join("")}</div>
            <div class="pdp-dots">${imgs.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
          </div>
          <div class="pdp-info">
            <nav class="crumbs label"><a href="shop.html">Shop</a><span>/</span><a href="${shopUrl(p.category)}">${esc(p.category)}</a></nav>
            <h1 class="h1">${esc(p.name)}</h1>
            <div class="pdp-price"><span id="price">${money(sizes[0].price)}</span>${p.inStock ? "" : '<span class="label muted">Sold out</span>'}</div>
            <p class="pdp-desc">${esc(p.description)}</p>
            <form id="add-form">
              ${showSizes ? `<div class="opt-label label"><span>Size</span><span class="muted" id="size-name">${esc(sizes[0].dims || sizes[0].label)}</span></div>
              <div class="swatches sizes">${sizes.map((s, i) => `<label><input type="radio" name="size" value="${esc(s.label)}"${i ? "" : " checked"}><span>${esc(s.label)}${sizes.length > 1 ? `<small>${money(s.price)}</small>` : ""}</span></label>`).join("")}</div>` : ""}
              ${p.colours.length ? `<div class="opt-label label"><span>Colour</span><span class="muted" id="col-name">${esc(p.colours[0])}</span></div>
              <div class="swatches">${p.colours.map((c, i) => `<label><input type="radio" name="colour" value="${esc(c)}"${i ? "" : " checked"}><span>${esc(c)}</span></label>`).join("")}</div>` : ""}
              <div class="buy">
                <div class="stepper lg"><button type="button" data-step="-1" aria-label="Decrease">−</button><input id="qty" type="number" min="1" max="20" value="1" aria-label="Quantity"><button type="button" data-step="1" aria-label="Increase">+</button></div>
                <button class="btn" id="add-btn" type="submit"${p.inStock ? "" : " disabled"}>${p.inStock ? "Add to cart" : "Sold out"}</button>
              </div>
            </form>
            <p class="lead-time">${esc(S.leadTime)}</p>
            <div class="trust">
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 11V6a2 2 0 1 1 4 0v4m0-1V4a2 2 0 1 1 4 0v6m0-2a2 2 0 1 1 4 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L3 13a2 2 0 0 1 3.4-2L7 12"/></svg>Handmade in small batches</div>
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>Delivery to Lithuania &amp; EU</div>
              <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3l2.4 5.6L20 9.3l-4.3 3.9 1.2 5.8L12 16l-4.9 3 1.2-5.8L4 9.3l5.6-.7z"/></svg>Every piece is unique</div>
            </div>
            <details class="acc" open><summary class="label">Details</summary><div class="acc-body"><ul>${sizes.filter((s) => s.dims).map((s) => `<li>${esc(s.label === "One size" ? "Size" : s.label)}: ${esc(s.dims)}</li>`).join("")}${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div></details>
            <details class="acc"><summary class="label">Delivery</summary><div class="acc-body">${ZONES.map((z) => `${esc(z.label)}: ${money(z.fee)}${z.freeFrom != null ? ` (free from ${money(z.freeFrom)})` : ""} · ${esc(z.eta)}`).join("<br>")}</div></details>
            <details class="acc"><summary class="label">Handmade note</summary><div class="acc-body">Each piece is cast and finished by hand. Small air bubbles, colour shifts and unique patterns are part of Jesmonite's character — not defects.</div></details>
          </div>
        </section>
        <section class="wrap section">
          <div class="sec-head"><h2 class="h2">You may also <em>like</em></h2><a class="ulink label" href="shop.html">All pieces <span class="arr">→</span></a></div>
          <div class="p-grid">${related.map(card).join("")}</div>
        </section>
        <div class="sticky-buy" aria-hidden="true"><div class="t"><b>${esc(p.name)}</b><span class="muted" id="sticky-price">${money(sizes[0].price)}</span></div><button class="btn" id="sticky-add"${p.inStock ? "" : " disabled"}>${p.inStock ? "Add to cart" : "Sold out"}</button></div>`;

      const form = $("#add-form"), qty = $("#qty");
      const getQty = () => Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1));
      const getSize = () => new FormData(form).get("size") || sizes[0].label;
      const getCol = () => new FormData(form).get("colour") || "";
      const update = () => { const s = sizeOf(p, getSize()); $("#price").textContent = money(s.price); $("#sticky-price").textContent = money(s.price); if ($("#size-name")) $("#size-name").textContent = s.dims || s.label; };
      root.querySelector(".buy .stepper").addEventListener("click", (e) => { const d = e.target.dataset.step; if (d) qty.value = Math.max(1, Math.min(20, getQty() + +d)); });
      qty.addEventListener("change", () => (qty.value = getQty()));
      form.addEventListener("change", (e) => { if (e.target.name === "colour") $("#col-name").textContent = e.target.value; if (e.target.name === "size") update(); });
      form.addEventListener("submit", (e) => { e.preventDefault(); if (p.inStock) addToCart(p, getSize(), getCol(), getQty()); });
      $("#sticky-add").addEventListener("click", () => { if (p.inStock) addToCart(p, getSize(), getCol(), getQty()); });

      const gal = $("#gal"), dots = $$(".pdp-dots i");
      gal.addEventListener("scroll", () => { const i = Math.round(gal.scrollLeft / gal.clientWidth); dots.forEach((d, k) => d.classList.toggle("on", k === i)); }, { passive: true });
      const bar = $(".sticky-buy");
      new IntersectionObserver(([en]) => bar.classList.toggle("show", !en.isIntersecting && en.boundingClientRect.top < 0)).observe($("#add-btn"));
    },

    cart() {
      const root = $("#cart");
      const lines = Cart.lines();
      if (!lines.length) { root.innerHTML = emptyBlock("Your cart is <em>empty</em>"); return; }
      root.innerHTML = `
        <div class="cart-wrap">
          <div class="cart-main">${lines.map((l) => `
            <div class="cline">
              <a class="frame" href="${pdpUrl(l.product)}">${pImg(l.product, 0, "", false)}</a>
              <div><h3><a href="${pdpUrl(l.product)}">${esc(l.product.name)}</a></h3><p class="muted" style="margin:6px 0 0">${esc(lineOpts(l))}${lineOpts(l) ? " · " : ""}${money(l.price)}</p>
                <div class="stepper"><button data-q="${l.i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-q="${l.i}" data-d="1" aria-label="Increase">+</button></div></div>
              <div class="side"><span class="h3" style="font-size:1.55rem">${money(l.price * l.qty)}</span><button class="rm" data-rm="${l.i}">Remove</button></div>
            </div>`).join("")}</div>
          <div class="cart-side">${summary("cart")}</div>
        </div>`;
      scanImgs();
    },

    checkout() {
      const root = $("#checkout");
      if (!Cart.lines().length) { root.innerHTML = emptyBlock("Your cart is <em>empty</em>"); return; }
      const form = $("#checkout-form"), sel = form.elements.country, pc = form.elements.postcode;
      sel.innerHTML = COUNTRIES.map((c) => `<option>${esc(c)}</option>`).join("");
      $("#lead").textContent = S.leadTime + ".";
      function refresh() {
        const country = sel.value, zone = zoneFor(country), sub = Cart.subtotal(), fee = feeFor(zone, sub);
        $("#ship-label").textContent = `${S.shipping.method} — ${zone.label}`;
        $("#ship-eta").textContent = zone.eta;
        $("#ship-price").textContent = fee ? money(fee) : "Free";
        $("#summary-slot").innerHTML = summary("checkout", country);
        const lt = country === "Lithuania";
        pc.pattern = lt ? "^(LT-?)?[0-9]{5}$" : "^[A-Za-z0-9 \\-]{3,10}$";
        pc.nextElementSibling.textContent = lt ? "Postcode (LT-00000)" : "Postcode";
        scanImgs();
      }
      sel.addEventListener("change", refresh);
      refresh();

      form.addEventListener("input", (e) => e.target.closest(".fld")?.classList.remove("bad"));
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        $$(".fld", form).forEach((f) => { const i = f.querySelector("input,textarea"); f.classList.toggle("bad", !!i && !i.checkValidity()); });
        if (!form.reportValidity()) return;
        const data = Object.fromEntries(new FormData(form));
        const zone = zoneFor(data.country), sub = Cart.subtotal(), fee = feeFor(zone, sub);
        const order = {
          ref: "S26-" + Date.now().toString(36).toUpperCase(),
          createdAt: new Date().toISOString(),
          customer: data,
          delivery: { method: S.shipping.method, zone: zone.id, country: data.country, fee },
          items: Cart.lines().map((l) => ({ id: l.id, name: l.product.name, size: l.size, colour: l.colour, qty: l.qty, price: l.price })),
          subtotal: sub, shipping: fee, total: sub + fee, currency: S.currency
        };
        const btn = form.querySelector("button[type=submit]");
        btn.disabled = true; btn.textContent = "Placing order…";
        try {
          await submitOrder(order);
          Cart.clear();
          root.innerHTML = `<div class="empty"><span class="label muted">Order received — ${esc(order.ref)}</span><h1 class="h1" style="margin-top:22px">Thank you, <em>${esc(data.firstName)}</em></h1><p class="lead" style="margin:0 auto 32px">We'll email ${esc(data.email)} to confirm payment and delivery.</p><a class="btn" href="shop.html">Continue shopping</a></div>`;
          emit("app:rerender", root);
          window.scrollTo(0, 0);
        } catch (err) {
          btn.disabled = false; btn.textContent = "Place order";
          toast("Something went wrong. Please try again.");
          console.error(err);
        }
      });
    },

    about() {
      const el = $("#delivery-text");
      if (el) el.innerHTML = `<p style="margin:0 0 14px">${esc(S.shipping.method)}. ${esc(S.leadTime)}.</p><table>${ZONES.map((z) => `<tr><td>${esc(z.label)} <span class="muted">· ${esc(z.eta)}</span></td><td>${money(z.fee)}${z.freeFrom != null ? ` · free from ${money(z.freeFrom)}` : ""}</td></tr>`).join("")}</table>`;
    },

    contact() {
      const m = $("#c-email"); m.textContent = S.email; m.href = "mailto:" + S.email;
      $("#c-phone").textContent = S.phone;
      $("#c-ig").href = S.instagram;
      $("#contact-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        if (!ev.target.reportValidity()) return;
        const d = new FormData(ev.target);
        location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent("Message from " + d.get("name")) +
          "&body=" + encodeURIComponent(d.get("message") + "\n\n— " + d.get("name") + " (" + d.get("email") + ")");
      });
    }
  };

  /* ==========================================================
     BACKEND HOOK — the order is NOT sent anywhere yet.
     Next step: POST to the backend, which creates a Stripe Checkout
     session and redirects the customer to pay.
     ========================================================== */
  async function submitOrder(order) {
    console.info("Order (not sent — no backend yet):", order);
    return order;
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderChrome();
    pages[document.body.dataset.page]?.();
    scanImgs();
    emit("app:ready");
  });
  window.addEventListener("storage", (e) => { if (e.key === CART_KEY) { syncCount(); drawDrawer(); } });
})();
