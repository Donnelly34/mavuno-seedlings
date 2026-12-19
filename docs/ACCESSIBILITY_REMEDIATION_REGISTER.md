# Accessibility Remediation Register

**Project:** Mavuno Seedlings
**Status:** DRAFT
**Date:** 18 December 2026
**Related:** `ACCESSIBILITY_STANDARDS.md`, `BEHAVIOUR_REMEDIATION_REGISTER.md`

Statuses: **RESOLVED** · **PARTIALLY RESOLVED** · **OPEN** · **BLOCKED**.

| ID | Original finding | Severity | Affected files | Root cause | Resolution | Status | Verification | Remaining limitations |
|---|---|---|---|---|---|---|---|---|
| A11Y-01 | `ivory` and `mist` used but undefined | Critical | `tailwind.config.js` + 15 usages each | Utility names never added to the theme | Mapped `ivory → surface`, `mist → surface-alt` in Tailwind | **RESOLVED** | Config inspection; production build | Rendered visual check still required |
| A11Y-02 | Primary button white-on-clay 1.64:1 | Critical | `components/ui/Button.jsx` | Light background paired with white text | Dark forest text on clay (7.21:1 measured) | **RESOLVED** | Contrast calculation; build | Hover/active states need browser check |
| A11Y-03 | Price text clay-on-surface 1.51:1 | Critical | `ProductCard.jsx`, `ProductDetail.jsx` | Accent token used as body text | Prices now forest (10.88:1) | **RESOLVED** | Contrast calculation; build | — |
| A11Y-04 | Leaf text 2.86:1 | High | Button, filters, chips, Home | Brand fill token used as text | Key text changed to forest; remaining leaf is decorative/on dark | **PARTIALLY RESOLVED** | Contrast calculation | Leaf token itself unchanged; semantic role redesign recommended |
| A11Y-05 | Soil text 4.33:1 | High | Many body/muted texts | Theme token just below 4.5:1 | Not changed | **OPEN** | Measured 4.33:1 | Requires palette/semantic-role decision across six themes |
| A11Y-06 | Gold active nav 3.69:1 | High | `Navbar.jsx` | Accent used for small text on dark | Active text now surface (11.86:1); gold underline retained | **RESOLVED** | Contrast calculation; build | — |
| A11Y-07 | Button nested in link | High | Home, Cart, NotFound, Wishlist | Navigation and action conflated | `ButtonLink` or single anchor used | **RESOLVED** | Source search; build | Other future usages must follow the pattern |
| A11Y-08 | Product card had no detail link | High | `ProductCard.jsx` | Card built as display + buttons only | Image and title link to `/shop/:id` | **RESOLVED** | Source inspection; build | No browser click test |
| A11Y-09 | Unnamed icon buttons | High | ProductCard, Cart, ProductDetail | Icons without labels | `iconButtonProps()` adds `aria-label`; wishlist also `aria-pressed` | **RESOLVED** | Source inspection | AT verification pending |
| A11Y-10 | Mobile drawer had no focus management | High | `Navbar.jsx`, `accessibility/focus.js` | No modal pattern | Focus trap, Escape, focus restore, `aria-modal` | **RESOLVED (CODE)** | Source inspection; build | Browser keyboard test pending |
| A11Y-11 | Unlabelled form controls | High | Shop, Checkout, PriceFilter, Home | Placeholders used as labels | Visible or `sr-only` labels added | **RESOLVED** | Source inspection; build | Screen-reader test pending |
| A11Y-12 | Tabs lacked ARIA semantics | Medium | `ProductDetail.jsx` | Visual tabs only | `tablist`/`tab`/`tabpanel`, `aria-selected`, arrow keys | **RESOLVED** | Source inspection; build | AT test pending |
| A11Y-13 | Related product image missing alt | Medium | `ProductDetail.jsx` | Omission | `alt={p.name}` | **RESOLVED** | Source inspection | — |
| A11Y-14 | Nested `<main>` landmarks | Medium | `ProjectStatus.jsx` | Page and Layout both owned main | Page wrapper changed to `div` | **RESOLVED** | Source inspection | — |
| A11Y-15 | No skip link | Medium | `Layout.jsx` | Not implemented | Skip link to `#main-content` | **RESOLVED** | Source inspection; build | Keyboard test pending |
| A11Y-16 | No route-specific titles | Medium | `App.jsx` | Single static title | Title map + product fallback in a route effect | **RESOLVED** | Source inspection; build | Dynamic product title is generic |
| A11Y-17 | Category cards looked clickable but were not | Medium | `Home.jsx` | Affordance without action | Cards are links to filtered Shop | **RESOLVED** | Source inspection; build | Filter URL behaviour to verify in browser |
| A11Y-18 | Weak focus indicators | Medium | Global CSS, Shop, PriceFilter | Outline removed, border used | Global `:focus-visible` plus ring utilities | **PARTIALLY RESOLVED** | Source inspection; build | Remaining `outline-none` utilities need rendered verification |
| A11Y-19 | Reduced motion ignored in ActiveFilterChips | Medium | `ActiveFilterChips.jsx` | No preference check | `useReducedMotion`; layout disabled; duration 0 | **RESOLVED WITH LIMITATION** | Source inspection | Animations still set values, but instantly |
| A11Y-20 | Small touch targets | Low | Cart, ProductDetail, wishlist | Padding-based sizes | Wishlist/carousel 44px; others ≥24px | **PARTIALLY RESOLVED** | Source inspection | Cart/detail controls remain below 44px |
| A11Y-21 | Colour-only selection | Low | Tag/Category/Wishlist filters | No state attribute | `aria-pressed` added | **RESOLVED** | Source inspection | Focus styling still to verify |
| A11Y-22 | Placeholder social links | Low | `Footer.jsx` | `href="#"` | Links removed; honest text note | **RESOLVED** | Source inspection; build | Real channels still absent |
| A11Y-23 | No automated accessibility tests | Informational | Project | No test runner | None | **OPEN** | No runner exists | Requires a frontend test-framework decision |

## Summary

| Status | Count |
|---|---:|
| Resolved | 17 |
| Resolved with limitation | 1 |
| Partially resolved | 3 |
| Open | 2 |
| Blocked | 0 |
| **Total** | **23** |
