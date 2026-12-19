# Behaviour Remediation Register

**Project:** Mavuno Seedlings
**Status:** DRAFT
**Date:** 18 December 2026
**Related:** `BEHAVIOUR_STANDARDS.md`, `ACCESSIBILITY_REMEDIATION_REGISTER.md`

| ID | Existing behaviour | Expected behaviour | Root cause | Affected files | Correction | Status | Verification evidence | Outstanding limitations |
|---|---|---|---|---|---|---|---|---|
| BEH-01 | Browse Seedlings navigated to `/shop` | Navigate to `/shop` (owner R1; the earlier scroll instruction is superseded) | CTA was briefly changed to an in-page anchor | `Home.jsx` | `ButtonLink to="/shop"`; the Featured Seedlings carousel remains independent | **RESOLVED** | Source inspection; build | Browser click test pending |
| BEH-02 | `<button>` nested in `<a>` | One semantic element per action | Composition mistake | Home, Cart, NotFound, Wishlist | `ButtonLink` / single `<a>` styled as button | **RESOLVED** | Source search; build | Future code must follow |
| BEH-03 | Horizontal strip, no controls or semantics | Accessible carousel | No carousel existed | `Home.jsx` | `FeaturedSeedlingsCarousel` + `useCarousel`: labelled region, slides, prev/next, boundaries, keyboard, native touch scroll, empty state, no autoplay | **RESOLVED** | Source inspection; build | Touch and screen-reader testing pending |
| BEH-04 | Products shown as "Best Sellers" from a tag | Honest label until sales evidence exists | No sales data | `Home.jsx` | Renamed "Featured Seedlings"; explicit curated-not-ranking note | **RESOLVED (DISCLOSURE)** | Source inspection | Real merchandising ranking remains an owner decision |
| BEH-05 | Product card did not open the product | Card links to detail | Missing link | `ProductCard.jsx` | Image and title link to `/shop/:id` | **RESOLVED** | Source inspection; build | Browser click test pending |
| BEH-06 | Category cards looked interactive but were inert | Navigate to category results | Affordance without action | `Home.jsx` | Cards are links to `/shop?category=<id>` | **RESOLVED** | Source inspection; build | URL filter behaviour to verify |
| BEH-07 | Mobile drawer lacked modal behaviour | Focus contained and restored | No focus management | `Navbar.jsx`, `accessibility/focus.js` | Trap, Escape, restore, `aria-modal` | **RESOLVED (CODE)** | Source inspection; build | Keyboard test pending |
| BEH-08 | Behaviour modules empty | Reusable behaviour foundation | Never populated | `design/behavior/*` | Implemented `motion`, `scroll`, `variants`, `index`; documented why `presence`, `transitions`, `ambient`, `gestures` remain empty | **PARTIALLY RESOLVED** | Source inspection; build | Further modules only when a real consumer exists |
| BEH-09 | Inconsistent scroll behaviour | Predictable route/scroll behaviour | Home manually scrolled; no restoration | `App.jsx`, `Home.jsx` | Route effect sets titles and scrolls to top except hashes; Home's duplicate effect removed | **PARTIALLY RESOLVED** | Source inspection; build | No per-route scroll-position restoration |
| BEH-10 | Motion fragmented and inline | Shared motion language | No central tokens | `behavior/motion.js`, `variants.js`, many components | Shared durations/easing/variants and accessibility motion helper | **PARTIALLY RESOLVED** | Source inspection; build | Many components still define inline transitions |
| BEH-11 | ActiveFilterChips ignored reduced motion | Respect preference | No check | `ActiveFilterChips.jsx` | Hook added; layout disabled; duration 0 | **RESOLVED** | Source inspection | Instant but still applied values |
| BEH-12 | Filter result changes not announced | Polite announcement | No live region | `Shop.jsx` | Result count is `role="status" aria-live="polite"` | **RESOLVED** | Source inspection | No AT test |
| BEH-13 | Newsletter form had no handler | Clear feedback without fake persistence | No implementation | `Home.jsx` | Controlled email + honest "not yet connected" message | **RESOLVED** | Source inspection; build | No real subscription backend |
| BEH-14 | Checkout accepted empty contact/delivery | Validate before advancing | No state or checks | `Checkout.jsx` | Controlled contact/delivery; Next disabled until required fields and email are valid; simulation disclosure | **PARTIALLY RESOLVED** | Source inspection; build | No field-level error messages; no payment/order |
| BEH-15 | Navbar search was a no-op | Submit a real search | No navigation | `Navbar.jsx` | Navigates to `/shop?search=<query>` | **RESOLVED** | Source inspection; build | Browser verification pending |
| BEH-16 | Cart/wishlist feedback inconsistent | Predictable feedback | Mixed patterns | ProductCard, Cart | Wishlist exposes `aria-pressed`; add-to-cart keeps its visible state | **PARTIALLY RESOLVED** | Source inspection | No global toast strategy |
| BEH-17 | Adjacent CTA "Our Story" nested in a link | Navigate to `/about` semantically | Nested control | `Home.jsx` | `ButtonLink to="/about"` | **RESOLVED** | Source inspection; build | Destination was already correct |
| BEH-18 | No global hover-glow policy | A subtle, theme-aware glow on applicable links/buttons, separate from focus | No shared hover state existed | `index.css` | Global pointer-only box-shadow for `a`/`button`/`[role=button]`; disabled controls excluded; reduced-motion aware | **RESOLVED (CSS)** | Rule inspected; build | Rendered visual and contrast verification pending |

## Summary

| Status | Count |
|---|---:|
| Resolved | 11 |
| Resolved (code only, browser verification pending) | 1 |
| Resolved (disclosure) | 1 |
| Partially resolved | 5 |
| Open | 0 |
| **Total** | **18** |

No finding is closed on the basis of a browser test, because no browser test was executed.
