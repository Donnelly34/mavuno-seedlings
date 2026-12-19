# A&B-01-R1 Corrective Report

**Project:** Mavuno Seedlings
**Milestone:** A&B-01-R1
**Status:** DRAFT FOR INDEPENDENT REVIEW
**Date:** 18 December 2026

## A. Repository Identity

| Item | Value |
|---|---|
| Repository | `C:\Users\donne\OneDrive\Desktop\mavuno-seedlings` |
| Branch | `feat/backend-foundation` |
| Starting HEAD | `9391978148bbd9f9b4e8e385488f81fa84d0dfd8` |
| Final HEAD | `9391978148bbd9f9b4e8e385488f81fa84d0dfd8` (unchanged) |
| Working tree | Preserved; only the authorized frontend and documentation files changed |
| Commit / push / merge / branch change | None |

## B. Reconciliation Findings

| Area | Finding | Action |
|---|---|---|
| Browse Seedlings | Contradicted the owner's latest instruction: it scrolled to `#featured-seedlings` | Corrected to `/shop` |
| Our Story | Already correct: `ButtonLink` to `/about` | Verified, unchanged |
| Featured Seedlings carousel | Exists and is independent of the CTA | Preserved |
| Global hover glow | Missing: hover styles were component-specific only | Implemented as a shared CSS policy |
| Accessibility foundation modules | Implemented in A&B-01 | Preserved |
| A11Y-05 (soil contrast) | Still open | Unchanged; requires an owner-approved palette decision |
| A11Y-23 (automated a11y tests) | Still open | Unchanged; frontend test runner not approved |
| Behaviour documentation | Contained the superseded scroll instruction | Updated |

## C. CTA Corrections

| CTA | Previous behaviour | Corrected behaviour | Files |
|---|---|---|---|
| Browse Seedings | `<a href="#featured-seedlings">` | `ButtonLink to="/shop"` | `src/pages/Home.jsx` |
| Our Story | `ButtonLink to="/about"` | Unchanged | `src/pages/Home.jsx` |

Evidence:
- `src/pages/Home.jsx:55` renders the Browse label inside a `ButtonLink`.
- `src/pages/Home.jsx:63` renders Our Story.
- The Featured Seedlings section remains at `Home.jsx:122` with its carousel; it is no longer the destination of Browse Seedlings.
- Both CTAs are semantic links; neither contains a nested button.

Not executed: browser pointer/keyboard activation. The build verifies compilation only.

## D. Global Hover-Glow Implementation

### Rule
Added to `src/index.css` under `@media (hover: hover) and (pointer: fine)`:

- Applies to `a`, `button:not(:disabled)` and `[role="button"]:not([aria-disabled="true"])`.
- Adds a two-layer, low-opacity `box-shadow` using `var(--color-accent)` (theme-aware) plus colour/background/border/opacity transitions.
- Uses `var(--transition-css-ease)` from the foundation tokens.

### Component coverage

| Component family | Classification | Notes |
|---|---|---|
| Header navigation links | Global glow + component hover text colour | `Navbar.jsx` |
| Primary/secondary/ghost buttons | Global glow + variant hover fills | `Button.jsx` |
| `ButtonLink` links | Global glow | `ButtonLink.jsx` |
| Product-card links | Global glow + image scale on hover | `ProductCard.jsx` |
| Footer links | Global glow + hover text colour | `Footer.jsx` |
| Icon-only buttons | Global glow + background hover | Cart, wishlist, quantity controls |
| Carousel previous/next | Global glow + background hover | `FeaturedSeedlingsCarousel.jsx` |
| Mobile navigation controls and links | Global glow | `Navbar.jsx` |
| Filter buttons and chips | Global glow + selected-state styling | Filter sidebar, chips |
| Form inputs | **Not applicable** | The requirement covers buttons and links |
| Disabled carousel controls | **Intentionally exempt** | Excluded by the selector |
| Print output | **Intentionally exempt** | Hover is not a print concern |

### Accessibility

- Hover and `:focus-visible` remain separate: the focus outline is not removed or replaced.
- Disabled buttons do not glow.
- The effect uses shadow only; it does not change geometry, so there is no layout shift.
- Touch devices are excluded by the pointer/hover media query.
- The existing global reduced-motion rule collapses the transition to effectively instant.
- The glow colour is the semantic accent token, so each theme keeps its identity.
- `color-mix()` is required for the translucent glow; browsers without it simply receive no glow (graceful degradation), not a broken layout.

## E. Verification Results

| Check | Result |
|---|---|
| `npm run build` | **PASSED** (final build 23.34 s) |
| `git diff --check` | No whitespace errors; Git reported CRLF conversion warnings only |
| CTA source check | Browse Seedlings is a `ButtonLink` to `/shop`; Our Story to `/about` |
| Global glow source check | Rule present at `src/index.css:16–39` |
| Hover-utility inventory | Executed; representative files identified |
| Browser pointer hover test | **NOT EXECUTED** |
| Browser keyboard activation test | **NOT EXECUTED** |
| Touch-device test | **NOT EXECUTED** |
| Rendered contrast measurement of the glow | **NOT EXECUTED** |
| Automated accessibility test | **NOT EXECUTED** (no frontend test runner) |
| Print preview | **NOT EXECUTED** |
| Backend suite | Not re-run (no backend file changed; latest executed result 60/60) |

No unexecuted check is reported as passed.

## F. Remaining Issues

- **A11Y-05:** soil text at 4.33:1 needs a semantic colour-role/palette decision across themes.
- **A11Y-23:** no automated accessibility tests; a frontend test runner requires owner approval.
- **Browser verification:** keyboard, hover, touch, zoom, print and screen-reader behaviour remain unverified.
- **Hover glow:** rendered appearance, contrast and interaction with existing component shadows need browser review.
- **Carousel:** touch and assistive-technology behaviour remain unverified.
- **Backend:** B2–B5 modules and Daraja integration are future work.

## G. Owner Decisions

1. Approve or reject the global hover-glow policy and its current visual parameters.
2. Decide whether to undertake a semantic palette redesign for A11Y-05.
3. Decide whether to approve a frontend test runner for automated accessibility checks.
4. Approve any commercial values used in the demonstration.
5. The existing BD decision register (prices, stock, delivery, payment, roles, privacy) remains open.

**No decision above has been made by the agent.**

---

# Addendum (18 December 2026) — Disabled-State Selectors and Browser Evidence Package

## H. Disabled-state selector investigation

### H1. Original rule

```css
@media (hover: hover) and (pointer: fine) {
  a,
  button:not(:disabled),
  [role='button']:not([aria-disabled='true']) { /* transition */ }

  a:hover,
  button:not(:disabled):hover,
  [role='button']:not([aria-disabled='true']):hover { /* glow */ }
}
```

### H2. Defects found

| ID | Defect | Evidence | Consequence |
|---|---|---|---|
| GLOW-D1 | `a:hover` did not exclude `aria-disabled="true"` links | Original selector list | A visually disabled link still glowed, implying it was actionable |
| GLOW-D2 | `[role='button']:not([aria-disabled='true'])` still matched a natively disabled `<button role="button" disabled>` | `:disabled` was absent from the role selector | A disabled button with an explicit role could receive the glow |
| GLOW-D3 | The transition rule and glow rule used different eligibility sets | `button:not(:disabled)` in one, role selector in the other | Inconsistent state behaviour |
| GLOW-D4 | Descendants of an `inert` subtree are not excluded | No `inert` handling | A glowed control could appear interactive inside an inert region |

### H3. Corrected rule (`src/index.css:23–39`)

```css
a:not([aria-disabled='true']),
button:not(:disabled):not([aria-disabled='true']),
[role='button']:not(:disabled):not([aria-disabled='true']) { /* transition */ }

a:not([aria-disabled='true']):hover,
button:not(:disabled):not([aria-disabled='true']):hover,
[role='button']:not(:disabled):not([aria-disabled='true']):hover { /* glow */ }
```

- Both native `disabled` and ARIA `aria-disabled="true"` are excluded.
- Links are covered by the ARIA form because they cannot be natively disabled.
- `inert` descendants remain a documented limitation (GLOW-D4, not corrected in this pass).
- CSS only governs appearance: components must still set `disabled`/`aria-disabled`, remove focusability and prevent activation.

### H4. Verification

| Check | Result |
|---|---|
| Source inspection of the corrected selectors | Passed (`index.css:23–35`) |
| Production build after the change | **Passed** (17.99 s) |
| Whitespace check | No whitespace errors |
| Rendered hover/disabled behaviour | **Not executed** |

## I. Browser-verification evidence package (prepared, not executed)

**Status: NOT EXECUTED.** No browser session was run in this pass. The package below is ready for execution.

### I1. Environment

- `npm run dev` (Vite) at `http://localhost:5173`.
- Browsers: current Chrome, Firefox, Safari (macOS/iOS if available), Edge.
- Viewports: 1440×900 desktop, 820×1180 tablet, 390×844 mobile.
- Reduced-motion emulation and touch emulation enabled in DevTools.

### I2. Verification matrix

| Case | URL / element | Action | Expected computed style | Evidence to capture |
|---|---|---|---|---|
| BV-01 Enabled primary CTA | `/` — Browse Seedlings | Hover | `box-shadow` ≠ `none` | Screenshot + computed style |
| BV-02 Keyboard focus | Same | Tab to control | `outline-style: solid`, `outline-width: 2px`, `outline-offset: 2px` | Screenshot |
| BV-03 Hover + focus | Same | Hover then Tab | Glow and outline both present | Screenshot |
| BV-04 Disabled carousel control | `/` — Previous at start | Hover | `box-shadow: none`; `cursor: not-allowed`; `opacity: 0.4`; not focusable | Screenshot |
| BV-05 ARIA-disabled link | Any link; set `aria-disabled="true"` in DevTools | Hover | `box-shadow: none` | Computed style |
| BV-06 Product-card link | `/shop` | Hover / focus | Glow + image scale / outline | Screenshot |
| BV-07 Footer link | Any page footer | Hover | Glow | Screenshot |
| BV-08 Mobile menu control | 390 px viewport | Tap / hover emulation | Glow only under fine pointer; no sticky hover after tap | Screenshot |
| BV-09 Reduced motion | Any page | Emulate `prefers-reduced-motion: reduce`; hover | `transition-duration` ≈ `0.01ms`; glow appears instantly | Computed style |
| BV-10 Layout stability | Any glowing control | Measure `getBoundingClientRect()` before/after hover | Identical width/height/top/left | Measurements |
| BV-11 Console health | All routes | Navigate and interact | No new console errors | Console capture |

### I3. Evidence record template

```
Case:            BV-__
Date:
Browser/version:
OS:
Viewport:
URL:
Element / selector:
Action:
Expected:
Actual (computed style):
  box-shadow:
  outline:
  transition-duration:
  cursor:
  opacity:
Bounding box before / after:
Screenshot file:
Console errors:
Result:          PASS / FAIL / BLOCKED
Reviewer:
```

Suggested screenshot naming: `ab-r1-BV01-chrome-1440.png`.

### I4. Future automation sketch (not installed, not executed)

```ts
// Requires owner approval for Playwright.
await page.goto('/');
const cta = page.getByRole('link', { name: /browse seedlings/i });
await cta.hover();
await expect(cta).toHaveCSS('box-shadow', /rgb/);
await page.emulateMedia({ reducedMotion: 'reduce' });
// assert the transition duration is effectively zero
```

### I5. Acceptance criteria

- Every enabled link/button glows on hover under a fine pointer.
- Disabled controls never glow and are not focusable.
- Focus-visible remains visible with and without hover.
- No layout shift.
- No sticky hover on touch.
- Reduced motion produces no perceptible transition.
- No new console errors.

### I6. Limitations

Forcing `:hover` in DevTools is not identical to real pointer input; final acceptance requires a human browser pass. Automated evidence requires a frontend test-runner decision that remains with the owner.
