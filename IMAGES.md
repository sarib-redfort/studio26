# Images & logo

Drop a file with the exact name into the folder → it replaces the placeholder automatically.
Each placeholder shows its expected filename in the bottom-left corner.
JPG or WebP, under ~400 KB each.

## Logo — `assets/img/brand/` (generated from logo-original.jpg)
| File | Where |
|---|---|
| logo-header.png | Header: S26 mark + "STUDIO 26" side by side (set in `config.js` → `logo`) |
| logo-mark.png / logo-mark-light.png | S26 mark: hero watermark / hero round seal |
| logo-full.png / logo-full-light.png | Full round logo: light version used in the footer |
| favicon.png, apple-touch-icon.png | Browser tab + phone home-screen icon |
| logo-original.jpg | Original file as supplied |

All PNGs have transparent backgrounds. A vector (SVG/AI/PDF) version from the designer would be sharper on large screens — send it if available.

## assets/img/site/
| File | Where | Shape |
|---|---|---|
| banner.jpg | Home hero, large photo (right half) | portrait/square, ~1600×1800 (keep subject centred) |
| banner-2.jpg | Home hero, small overlapping photo | portrait 4:5 |
| intro.jpg | Home "About Studio 26", large photo | portrait 4:5 |
| intro-2.jpg | Home "About Studio 26", small square (texture/detail close-up) | square 1:1 |
| category-trays.jpg | Category tile | portrait 3:4 |
| category-bowls.jpg | Category tile | portrait 3:4 |
| category-matching-sets.jpg | Category tile | portrait 3:4 |
| category-gift-sets.jpg | Category tile | portrait 3:4 |
| category-other-home-decor.jpg | Category tile | portrait 3:4 |
| gift.jpg | Home gift-sets band | portrait 4:5 |
| about-1.jpg | About page wide banner | landscape 21:9 |
| about-2.jpg | About story | portrait 4:5 |

## assets/img/products/
Per product id (see `assets/js/products.js`):
| File | Use |
|---|---|
| `<id>-1.jpg` | Main photo (cards, gallery, cart) |
| `<id>-2.jpg` | Hover photo on cards + gallery |
| `<id>-3.jpg` | Gallery |

Portrait 4:5, ~1200×1500. Example: `oval-terrazzo-tray-1.jpg`.
Different number of photos → list them in the product's `images: [...]`.
