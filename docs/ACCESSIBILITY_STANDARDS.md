# Accessibility Standards

**Project:** Mavuno Seedlings
**Status:** DRAFT
**Date:** 18 December 2026
**Intended engineering target:** WCAG 2.2 Level AA

> This document defines engineering standards. It is not a claim that the current application conforms. Conformance requires rendered, browser and assistive-technology verification.

## 1. Principles

1. Semantic HTML first; ARIA only when native semantics cannot express the pattern.
2. Every action must be operable by keyboard, pointer and touch.
3. No information or state may be conveyed by colour alone.
4. Motion is optional: content and actions must work without animation.
5. Accessibility is verified at three levels: design-token calculation, rendered component inspection, browser/assistive-technology testing.

## 2. Semantics and Structure

- One `<main>` landmark per page. `Layout.jsx` owns it; pages must not nest another.
- Use `<nav>`, `<header>`, `<footer>`, `<section>` with accessible names where meaningful.
- One `<h1>` per page; headings must not skip levels.
- Use `<button>` for actions and `<a>`/`<Link>` for navigation. Never nest one inside the other.
- Lists of products use list semantics where the visual layout is a list.

## 3. Keyboard and Focus

- All interactive elements are reachable and operable in a logical order.
- Visible focus is mandatory. A global `:focus-visible` treatment is the baseline; components may strengthen it, not remove it.
- Drawers and dialogs trap focus, close on Escape where appropriate, and restore focus to the invoking control.
- After navigation (route or in-page anchor), focus moves to a meaningful target (heading or main region).
- Skip-to-content is provided before the navigation.

### WCAG clarification

- **2.4.7 Focus Visible** requires that keyboard focus be visible. It does not itself impose a universal 3:1 ratio.
- **1.4.11 Non-text Contrast** requires 3:1 for visual information needed to identify UI components and states, which is how focus-indicator contrast is normally assessed.
- Passing a colour-token calculation does not establish WCAG compliance. Rendered components and assistive technology must be tested.

## 4. Names, Labels and Descriptions

- Icon-only controls require an accessible name (`aria-label` or visually hidden text).
- Form controls require a programmatic label; placeholders are hints, not labels.
- Images require meaningful `alt` text or an explicit decorative treatment (`alt=""` + `aria-hidden` when appropriate).
- Toggle buttons expose state with `aria-pressed`; tabs use `role="tab"`/`tabpanel` with `aria-selected` and `aria-controls`.

## 5. Forms and Validation

- Errors are identified in text, associated with the field, and announced.
- Required fields are indicated programmatically and visually.
- Do not remove focus outlines to replace them with a low-contrast border.
- Submission must not imply backend persistence that does not exist.

## 6. Colour and Contrast

| Content | Minimum |
|---|---|
| Normal text | 4.5:1 |
| Large text (≥24px, or ≥18.66px bold) | 3:1 |
| UI components, focus indicators, graphical objects | 3:1 |

- Use semantic theme roles, not undefined utility names.
- A token pair must be measured with a contrast function before use.
- The same accent token may not be readable on both light and dark surfaces; define separate semantic roles where needed.

## 7. Motion and Reduced Motion

- Honour `prefers-reduced-motion: reduce` centrally.
- Reduced motion means instant or near-instant state changes, not removal of functionality.
- No autoplay carousels.
- Never animate in a way that blocks input or delays content access.
- Parallax, large transforms and continuous ambient motion are disabled under reduced motion.

## 8. Responsive Behaviour and Zoom

- Content must reflow at 320 CSS px width without loss of information or horizontal page scrolling (WCAG 1.4.10).
- Text must remain usable at 200% zoom and 400% reflow.
- Text must support enlargement without clipping (1.4.4).
- Touch targets: 24×24 CSS px minimum (2.5.8 AA); 44×44 preferred for primary touch controls.

## 9. Components

- **Product cards:** image and title link to the detail page; add-to-cart and wishlist are separate buttons with names.
- **Carousels:** labelled region, previous/next controls with names, boundary states, keyboard support, no autoplay, reduced-motion support, no duplicate slides.
- **Drawers:** focus trap, Escape, focus restore, `aria-modal` where appropriate.
- **Status messages:** `role="status"`/`aria-live="polite"` for non-urgent updates; never announce every animation frame.

## 10. Testing and Release Criteria

| Level | Method | Required evidence |
|---|---|---|
| Token | Contrast calculation | Measured ratios for every foreground/background pair |
| Component | Rendered inspection, keyboard walk-through | Focus order, names, states, no nested controls |
| Browser/AT | NVDA/VoiceOver, 200%/400% zoom, reduced motion, touch | Recorded pass/fail per criterion |

Release gate: no open AA failure in a primary journey; any known exception documented with an owner and a date.
