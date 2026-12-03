/* ==========================================================
   Studio 26 — subtle motion: smooth scroll, header behaviour,
   soft fade-ins, gentle banner intro. Uses GSAP + ScrollTrigger + Lenis
   (assets/vendor). Static page if missing or "reduce motion" is on.
   ========================================================== */
(function () {
  "use strict";

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let lenis = null;

  /* ---------- scroll lock (menu, drawer) ---------- */
  document.addEventListener("lock", () => { lenis ? lenis.stop() : (document.body.style.overflow = "hidden"); });
  document.addEventListener("unlock", () => { lenis ? lenis.start() : (document.body.style.overflow = ""); });

  /* ---------- header: solid after scroll, hides on scroll down ---------- */
  function headerScroll() {
    const h = $("#site-header"); if (!h) return;
    let last = 0;
    const on = () => {
      const y = window.scrollY;
      h.classList.toggle("scrolled", y > 30);
      const hide = y > 240 && y > last && !document.body.classList.contains("menu-open");
      h.classList.toggle("hidden", hide);
      document.body.classList.toggle("header-shown", !hide && y > 30);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true }); on();
  }

  /* ---------- word mask for headings ---------- */
  function maskWords(el) {
    if (el.dataset.splitDone === "1") return $$(".wi", el);
    const walk = (node) => Array.from(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const m = document.createElement("span"); m.className = "line-mask";
          const w = document.createElement("span"); w.className = "wi"; w.style.display = "inline-block"; w.textContent = part;
          m.appendChild(w); frag.appendChild(m);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el); el.dataset.splitDone = "1";
    return $$(".wi", el);
  }

  function initLenis() {
    if (!window.Lenis || reduce) return;
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    }
  }

  function intro() {
    const tl = gsap.timeline({ delay: .1 });
    const banner = $(".banner");
    if (banner) {
      tl.from($(".banner .frame img"), { scale: 1.08, duration: 2.4, ease: "expo.out" }, 0)
        .from(maskWords($(".banner .display")), { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: .05 }, .15)
        .from($$(".banner p, .banner-cta"), { y: 18, opacity: 0, duration: .9, ease: "power3.out", stagger: .08 }, .5);
    }
    $$("[data-split-intro]").forEach((h, i) => tl.from(maskWords(h), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: .04 }, .1 + i * .1));
    const fades = $$("[data-intro]");
    if (fades.length) tl.from(fades, { y: 18, opacity: 0, duration: .9, ease: "power3.out", stagger: .07 }, .3);
    // Safety net: if frames stall (slow device, throttled tab), never leave intro text hidden.
    setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 3000);
  }

  function scrollAnims() {
    $$("[data-split]:not([data-split-intro])").forEach((h) => gsap.from(maskWords(h), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: .04, scrollTrigger: { trigger: h, start: "top 88%" } }));

    const rev = $$("[data-reveal]");
    if (rev.length) {
      gsap.set(rev, { opacity: 0, y: 36 });
      ScrollTrigger.batch(rev, { start: "top 92%", once: true, onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .08, overwrite: true }) });
    }
  }

  document.addEventListener("app:rerender", (e) => {
    if (!hasGsap || reduce) return;
    const els = $$("[data-reveal]", e.detail || document);
    gsap.fromTo(els, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: "expo.out", stagger: .05 });
    ScrollTrigger.refresh();
  });

  document.addEventListener("app:ready", () => {
    headerScroll();
    if (!hasGsap || reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    initLenis();
    intro();
    scrollAnims();
    window.addEventListener("load", () => ScrollTrigger.refresh());
  });
})();
