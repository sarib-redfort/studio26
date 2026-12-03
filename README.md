# Studio 26 — shop frontend

Plain HTML/CSS/JS, no build step. Libraries bundled in `assets/vendor/`
(GSAP 3.12.5, ScrollTrigger 3.12.5, Lenis 1.1.13).

## What to edit (until the admin panel exists)

| What | File |
|---|---|
| Logo, email, phone, Instagram, lead time, delivery zones & fees | `assets/js/config.js` |
| Categories, products, sizes + prices, colours | `assets/js/products.js` |
| Photos | see `IMAGES.md` |
| Brand colours, fonts | top of `assets/css/style.css` (`:root`) |
| Page text (banner, intro, about, returns) | `.html` files — placeholders marked `TODO` |

## Structure
- Categories: Trays · Bowls · Matching sets · Gift sets · Other home décor
- Sizes: each size has its own price; cart stores product + size + colour
- Delivery: zones (Lithuania / EU). Customer picks a country at checkout → fee follows the zone
- Motion: subtle (smooth scroll, fade-ins). Off when the visitor prefers reduced motion

## Not done yet — next step (backend)
- Admin panel: products, photos, prices, orders
- Orders saved + order emails (owner + customer)
- Stripe payment (cards, Apple Pay, Google Pay) — hook: `submitOrder()` in `assets/js/app.js`
- Contact form via server (currently opens email app)
- Terms of sale / privacy policy pages
