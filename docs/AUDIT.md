# Quality audit, round 1 (2026-11-16)

Method: independent pass over the finished build with scripts in `docs/audit/` (headless Edge driven over the DevTools protocol, a production-like gzip server, PHP preview) plus screenshot review. **Lighthouse and axe-core could not be installed (npm registry unreachable from this machine)**, so accessibility and performance were measured with own heuristics and the browser's own APIs. That is comparable but not identical to a Lighthouse score.

## What was wrong and what was fixed

| Area | Finding (measured) | Fix |
|---|---|---|
| Contrast | 60+ numerals and index labels in Natural Green `#7CB342` on cream: 2.0 to 2.5:1 (need 3:1 large, 4.5:1 small) | New token `--moss-ink #3F6F18` (4.8 to 6.0:1 on all light backgrounds) for numerals, steps, emphasised words; card numerals no longer rely on opacity |
| Text size | 11 px labels (Symbolbild tags, timeline tags, contact captions) | Raised to 12 px minimum |
| Touch targets | Buttons and filter chips 42 to 43 px high on phones | `min-height: 44px` on buttons and chips |
| Layout | Horizontal scroll at 320 px on all five service pages (related-service cards), on Kontakt (3-step progress bar) and on Datenschutz/Impressum (long German word in H1) | Card grid with `minmax(0,1fr)`, compact progress labels below 420 px (labels stay available to screen readers), legal pages shrink/break long words |
| Mobile design | Five full-height service cards stacked vertically: roughly 3,500 px of scrolling for one section | Below 900 px the cards become a swipeable scroll-snap row with a swipe hint; desktop keeps the stacking animation |
| INP | Opening the mobile menu took **976 ms** (4x CPU slowdown, software rendering) | Removed the 14 px backdrop blur on the sticky header: worst interaction now **112 ms** |
| Fonts | 112 KB of fonts, text paint waited for them | Limited the variable-weight axes to the weights actually used and Latin glyphs only: 78 KB (Fraunces italic 44 to 20 KB) |
| Logo | 21 KB / 41 KB WebP | 17.8 KB / 34.7 KB |
| Keyboard | Mobile menu left focus on the page behind it; Escape did not return focus; form errors were not tied to their fields | Menu moves focus in, makes the page `inert` while open, Escape closes and returns focus to the burger; each error is linked with `aria-describedby`; focus moves to the step heading |
| Images (earlier today) | Soft 1k photos, repeated pictures on one page | 2k high-quality renders, AVIF + WebP, every page uses each photo once (`docs/dupe_check.mjs`) |

## Test results (what was actually executed)

**Layout and accessibility heuristics: 16 pages x 6 widths (320, 375, 390, 768, 1024, 1440) = 96 runs, reduced motion emulated**
- Before fixes: 652 issue instances. After fixes: no horizontal overflow, no overlap, no clipped text, no missing alt/labels/names, one H1 per page, no heading jumps, no duplicate IDs, no positive tabindex, `lang="de"`, landmarks present, no text under 12 px, no touch target under 44 px (phones) / 24 px (desktop), no contrast failure on solid backgrounds.
- Remaining flags are intentional or out of reach of the script: 22 text elements sit on photographs (hero overlay) and were checked visually only, and the visually hidden step labels on the 320 to 420 px contact form are reported by the script as "clipped".

**Keyboard (real key events):** skip link is first; desktop tab order is logical; all tabbed controls show a focus indicator; the Leistungen dropdown opens by keyboard; mobile menu opens with Enter, focus enters it, page behind is inert, Escape closes and returns focus; form: Space toggles options, Enter moves between steps, validation focuses the first invalid field and its error is announced via `aria-describedby`.

**Functional (DOM-level, real input events):** PLZ check (valid, outside area, too short, non-numeric), calculator (preselect from service page, three modifier combinations checked by hand, negative, text, oversized input), service finder (five paths), 3-step form (empty, bad, valid, WhatsApp fallback text, honest "not sent yet" panel), before/after slider, gallery buttons, project filter, FAQ. Re-run after all fixes: all passed.

**Performance (lab, headless Edge, emulated mobile: 390x844 @2x, 4x CPU slowdown, 1.6 Mbit/s, 150 ms RTT, gzip, cache off, median of 5):**

| Page | FCP | LCP | CLS | TBT | Transfer |
|---|---|---|---|---|---|
| Home (mobile) | 2.05 s | 2.05 s | 0 | 145 ms | 252 KB |
| Service page (mobile) | 1.59 s | 2.27 s | 0 | 356 ms | 273 KB |
| Kontakt (mobile) | 1.67 s | 1.67 s | 0 | 51 ms | 189 KB |
| Projekte (mobile) | 1.74 s | 1.74 s | 0 | 140 ms | 389 KB |
| Home (desktop, no throttling) | 1.58 s | 1.58 s | 0.006 | 201 ms | 398 KB |

INP-style check (real clicks and typing under the same CPU slowdown): worst event 112 ms (home), 56 ms (finder), 64 ms (calculator), 72 ms (filter), 168 ms (contact step change). All below 200 ms.
Third-party requests: none (all pages load only from their own origin). Cookies and local/session storage: none set.
Run-to-run variance in this setup is large (the same page ranged 1.6 to 2.7 s), so treat the figures as indicative lab values, not real-user Core Web Vitals. The service page TBT of 356 ms is the weakest number; it comes from the scroll animations and is the first place to trim if field data is poor.

**SEO checks (crawl of 14 indexable pages + 404):** titles 45 to 63 characters, descriptions 135 to 158 (home and Preise trimmed), one canonical per page, JSON-LD parses everywhere, 111 assets and all internal links resolve, sitemap lists the 12 indexable pages, Impressum/Datenschutz/Danke are `noindex`. Structured data matches visible content: HomeAndConstructionBusiness (name, address, phone, area), Service per service page, FAQPage only where the same Q&A is visible, BreadcrumbList on inner pages. No rating, review, price or opening-hours markup because none of that is verified.

## Not tested / not possible here
- Lighthouse, axe, WAVE, real-user CWV, Search Console. Re-run Lighthouse (mobile) and PageSpeed on the live domain.
- Real devices (iOS Safari, Android Chrome), screen readers (NVDA, VoiceOver), real touch gestures on the swipe row.
- Real mail delivery of the form (`api/contact.php` is syntax-checked only), `.htaccess`/CSP on a real host, HTTP/2 or Brotli behaviour.
- Contrast of text placed directly on photographs (hero) was reviewed visually, not measured.

## Production blockers (need the client or a lawyer, nothing was invented)
1. Domain, e-mail address and mail setup for the form; `staging: true` currently keeps the site out of search engines.
2. Impressum and Datenschutz contain yellow placeholders (Geschäftsführung, Handelsregister, USt-IdNr., Kammer, e-mail, hosting provider). Legal review required. Also decide whether a barrier-freedom statement is needed (depends on company size).
3. Confirm the phone number (leading 0 assumed) and that WhatsApp is active on it.
4. Approve or replace the calculator ranges; they are market orientation, not GrünForm prices.
5. Confirm the service area (towns and PLZ list), the "Arbeitsweise" commitments, the five-step process and the Pflegeabo offer.
6. Replace the AI "Symbolbild" photos with real project photos; add real reviews, team and credentials only when they exist.

## Honest design verdict
Typography, palette, leaf-corner frames, survey-line labels and the timeline give the site a recognisable identity, and mobile is now designed (swipe row, sticky action bar, compact form progress). Weak spots that remain: the sticky stacking cards and horizontal gallery are familiar patterns, the photography is AI-generated and cannot carry trust the way real project photos will, and Fraunces is a widely used display face (kept deliberately, pending the client's decision). The site is a strong, working front end, but it is **not production-ready until the blockers above are closed**.
