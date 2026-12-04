# Nolan Day Studio build standard (v1, Dec 2026)

Every site, every plan. The R.W. Stoneworks demos are the floor; this is how we go past them on purpose instead of by luck. Sample built to this standard: `p/2e8e4a/r-w-stoneworks-washington/pro/`.

## 0. Before any pixel: the facts sheet
Make `facts.json` for the shop and build only from it. Every line has a source (Google listing, their Facebook, their own words, Chamber page).
- Trade checked against their Google category **and** their own photos. If the photos say masonry, it's masonry, whatever the lead list says.
- Name, phone, hours, towns, services, review count and rating, 3 to 5 review quotes copied word for word with the reviewer's name as Google shows it.
- Photos: their own, with where each came from. Note which pairs can be a before/after.
- Never invent: years in business, licenses, insurance, warranties, prices, "free estimates", service radius, team size. If the owner hasn't said it, it isn't on the site.

## 1. Design system (per shop, from tokens)
One CSS file of tokens, set from the shop's own look (truck, sign, logo, the colors in their best photo).
- **Color:** 1 dark (text/ground), 1 light (paper), 1 accent taken from their work (ember for fire pits, safety orange for an excavator, chrome blue for a detail shop), 2 neutrals. Contrast AA everywhere (4.5:1 body, 3:1 large text).
- **Type:** one display face with character + one clean text face. Max 2 families, self-hosted woff2, subset to Latin, `font-display: swap`. Display sizes with `clamp()`: H1 44 to 104px, H2 32 to 64px, body 17 to 18px, line height 1.55.
- **Space:** 8px grid. Section padding `clamp(72px, 12vw, 160px)`. Max text width 62ch.
- **Shape:** one radius (e.g. 14px) for cards, full pill for buttons. One shadow style.
- **Texture:** something from the trade (stone grain, blueprint grid, paint swatch) done in CSS/SVG at under 2 KB. No stock textures.

## 2. Page patterns (in this order on the home page)
1. **Hero:** the single best real photo, a 4 to 8 word promise in their words, Call + Text buttons, and a proof line (rating, review count, town). Must work at 390px wide with the buttons above the fold.
2. **Proof strip:** stars and count, "Morton-based", whatever is true and short.
3. **Services:** cards with a real photo each, "starting at" price only if the owner gave one. Pro: each card opens its own page.
4. **Signature moment:** the one interactive thing that only fits this trade (sketch-to-stone for masonry, warning-light guide for a garage, paint-color picker for a painter). One, not five.
5. **Work:** gallery from their photos, before/after where pairs exist, lightbox with captions saying what the job was.
6. **How we work:** 4 steps in plain words.
7. **Reviews:** 3 quotes word for word, name, "Google review", link to all reviews.
8. **FAQ** (Pro and up): 5 to 7 real questions.
9. **Quote / contact:** the text-us tool or quote builder, phone, hours, map link, towns.
10. **Footer:** name, phone, town, hours, links. Pinned mobile bar (Call · Text · Quote) on every page.

## 3. Imagery
- Their photos only for anything presented as their work. Illustration (drawings, diagrams, icons) is fine if it's clearly illustration.
- Grade all photos as one set: same white balance, slight contrast lift, consistent crop ratios (4:3 cards, 3:4 tall, 16:9 wide).
- Low-res source? Don't stretch it full-bleed. Frame it (card, mask, duotone backdrop) at the size it can hold. Never upscale past 1.5x.
- Export AVIF + WebP + JPEG fallback via `<picture>`, `srcset` at 480/800/1200/1600, explicit width/height, `loading="lazy"` below the fold, hero `fetchpriority="high"`.
- Alt text says what the job is ("Round flagstone patio with fire pit, lit at night").

## 4. Motion
Motion has to explain or reward, never decorate. Budget: one signature motion per page plus small reveals.
- **Allowed:** entrance reveals (opacity + translateY 16 to 24px, 600 to 900ms, `cubic-bezier(.22,1,.36,1)`, stagger 60 to 90ms); image clip/mask reveals; scroll-linked scenes that tell the job (sketch → stone, dig → base → stone); before/after drag; number counters for real numbers; hover lift on cards (desktop only); view transitions between pages (`@view-transition { navigation: auto }`).
- **Never:** scroll-jacking, parallax on text, autoplay sound, carousels that move on their own, cursor trails, anything that hides the phone number.
- **Tech:** animate `transform`/`opacity`/`clip-path` only. IntersectionObserver for reveals, one `requestAnimationFrame` loop for scroll scenes, CSS scroll-driven animations where supported with a JS fallback. No animation libraries unless the effect truly needs one.
- **Respect `prefers-reduced-motion`:** everything shows in its end state, sliders still work.

## 5. Performance budget (checked before every send)
- Home page under **500 KB** on first load on a phone, hero image under 180 KB.
- JS under **30 KB** per page (no frameworks), CSS under 40 KB.
- LCP under 2.0s and CLS under 0.05 on a throttled 4G phone profile. Lighthouse mobile Performance 95+, Accessibility 100, SEO 100.
- No third-party scripts except analytics the owner approved.

## 6. Accessibility
Tap targets 44px+, visible focus rings, real `<button>`/`<a>`, form labels, skip link, `lang="en"`, headings in order, works with zoom at 200%.

## 7. Local search setup
- Title: `Service in Town | Business Name`. Meta description in their voice with the town.
- `LocalBusiness` JSON-LD (the right subtype, e.g. `HomeAndConstructionBusiness`, `AutoRepair`) from facts.json only: name, phone, area served, URL, sameAs (Google, Facebook). Rating markup only if it mirrors live Google numbers.
- Pro: one page per service with its own H1, title, and FAQ. Town pages only for towns the owner confirms they want.
- Sitemap and canonical URLs. Google listing's website field points at the site.

## 8. QA before anything goes to a lead
1. Every fact on the page matches facts.json and its source.
2. Phone link and text link tested (the number in `tel:` and `sms:` matches the shown number).
3. Trade check: someone who knows nothing about the shop could guess its trade from the hero photo alone.
4. Screens at 390, 768, 1280 and 1600 wide; reduced motion on; keyboard-only pass.
5. Budget check (section 5).
6. "Sample site by Nolan Day Studio, not the official site" bar on every preview.
7. Ask: would this look made by hand to the owner's best customer? If any part looks like a template, redo that part.
