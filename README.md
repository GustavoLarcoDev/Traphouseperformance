# Trap House Performance

A fast, mobile-first website for **Trap House Performance**, a Texas diesel and truck performance shop: diesel tuning, EZ Lynk remote tuning, lift kits, exhaust, lighting, paint and wraps.

**Live demo:** https://gustavolarcodev.github.io/Traphouseperformance/

![Desktop screenshot](docs/screenshots/desktop.webp)

<p align="center"><img src="docs/screenshots/mobile.webp" width="300" alt="Mobile screenshot"></p>

## Stack

- **Semantic HTML5**: landmarks, skip link, labelled navigation, one `h1`, JSON-LD (`AutoRepair`)
- **Modern CSS, no framework**: custom properties for every token, CSS Grid, `clamp()` fluid type, mobile-first breakpoints (640 / 960 / 1200px)
- **Vanilla JavaScript**, one small deferred file:
  - `IntersectionObserver` for reveal-on-scroll, the header state and pausing the hero video off-screen
  - Accessible `<dialog>` lightbox for photos and clips (Esc, arrow keys, swipe, focus trap and focus return)
  - Quote form that validates inline and then opens **WhatsApp** (`wa.me`) or **SMS** with the request already written, so no backend or email client is needed
- **No build step.** Static files deployed straight to GitHub Pages.

## Highlights

- **Performance budget:** about 0.65 MB on first load on mobile. Phone photos were re-encoded to WebP at 640/1080 widths with `srcset`/`sizes`. Every below-the-fold image has `width`/`height`, `loading="lazy"` and `decoding="async"`. The original 27 MB of phone videos became four short, silent clips (about 0.2 to 0.6 MB each, MP4 + WebM).
- **Hero video done responsibly:** the looping clip only loads when the visitor has not asked for reduced motion or data saving. Otherwise the preloaded poster image is shown.
- **Accessibility:** visible `:focus-visible` rings, 44px+ tap targets, AA contrast on body and muted text, descriptive alt text, labelled form fields with `autocomplete` and inline errors.
- **Reduced motion:** all transitions and entrance animations are disabled under `prefers-reduced-motion`.
- **Mobile UX:** full-screen menu (`aria-expanded`, Esc to close) and a sticky Text / WhatsApp action bar that doesn't cover content.
- **SEO & sharing:** title and description, canonical URL, Open Graph and Twitter cards with a 1200×630 image, SVG favicon and Apple touch icon.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Project structure

```
.
├── index.html            # single page: hero, services, remote tuning, shop, gallery, contact
├── assets/
│   ├── css/styles.css    # tokens, base, layout, components, sections, utilities
│   └── js/app.js         # nav, reveal, hero video, lightbox, quote form
├── media/                # optimized WebP photos + short MP4/WebM clips
├── docs/screenshots/     # README images
├── favicon.svg, favicon-32.png, apple-touch-icon.png, og-image.jpg
└── .nojekyll             # serve files as-is on GitHub Pages
```

## Credits

Design and development by [Gustavo Larco](https://github.com/gustavolarcodev). Photos and clips courtesy of Trap House Performance.
