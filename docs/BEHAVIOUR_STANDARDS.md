# Behaviour Standards

**Project:** Mavuno Seedlings
**Status:** DRAFT
**Date:** 18 December 2026

## 1. Principles

1. Interactions work without animation.
2. Keyboard, pointer and touch reach the same functionality.
3. No autoplay by default.
4. Motion respects `prefers-reduced-motion`.
5. Every visual affordance corresponds to a real action.
6. Components behave predictably and consistently.

## 2. Navigation

- Header links navigate; the active destination is indicated by more than colour.
- Mobile navigation is a drawer with focus containment, Escape dismissal and focus restoration.
- Footer links lead to real destinations. Placeholder links (`href="#"`) are prohibited.
- Route changes reset scroll unless a hash target is present, and set a route-specific document title.

## 3. Calls to Action

- A CTA performs one clearly stated action.
- Primary homepage CTAs are navigation actions: **Browse Seedlings → `/shop`** and **Our Story → `/about`**. Both render as semantic links, never as a button nested in a link.
- In-page anchors remain allowed for secondary navigation: use a native anchor to a stable section ID with `scroll-margin-top` for the sticky header.
- Smooth scrolling is enabled only when motion is allowed; reduced motion jumps instantly.
- Focus moves to the destination heading (or the first meaningful control) after in-page navigation.
- Never wrap a `<button>` in an `<a>` or vice versa. Use a link styled as a button for navigation.

## 4. Scrolling and Anchors

- Section targets have `id` and `scroll-margin-top` equal to the sticky header height.
- Scroll restoration is explicit, not accidental.
- Anchor navigation preserves browser history semantics unless the owner approves otherwise.

## 5. Carousels

- Use native scroll-snap where it provides simpler, more robust touch behaviour.
- Provide previous/next buttons with accessible names and disabled boundary states.
- No autoplay.
- No duplicated slides to fake infinity.
- Keyboard-operable when the track or controls have focus.
- Empty and insufficient-content states are handled.
- Slide position changes may be announced politely; not every animation frame.
- Product cards inside the carousel must be real links.

## 6. Search

- Search inputs are labelled and submit a real query.
- A search control that does nothing is a defect, not a placeholder.
- Cross-page search navigates with a durable query (URL parameter), not transient component state.

## 7. Product Cards

- The image and title link to the product detail page.
- Add-to-cart and wishlist are independent buttons with accessible names and visible feedback.
- Hover effects are enhancements; focus states must provide equivalent affordance.
- No card-level click handler that conflicts with inner controls.

## 8. Cart and Wishlist

- Quantity and removal controls have names and 44px preferred targets.
- State changes are visible and announced.
- Persisted data must remain compatible with the existing storage keys.

## 9. Forms and Validation

- Labels are visible or programmatically associated.
- Invalid submission identifies each field and announces the summary.
- Demonstration forms clearly disclose that no backend action occurred.
- Do not clear user input on failure.

## 10. Dialogs and Drawers

- Focus enters the overlay, is trapped, and returns to the trigger on close.
- Escape closes unless destructive confirmation is pending.
- Background content is inert while modal.
- Motion respects reduced motion.

## 11. Loading, Empty, Error and Success

Every data-driven view defines all four states. Loading skeletons must not shift layout. Errors must be human-readable and recoverable. Success must not overstate what happened.

## 12. Motion Tokens

| Token | Duration | Use |
|---|---|---|
| `fast` | 150 ms | Micro feedback |
| `normal` | 250 ms | Standard transitions |
| `slow` | 400 ms | Entrances and larger reveals |
| easing | `cubic-bezier(0.22, 1, 0.36, 1)` | Default |

Reduced motion collapses durations to ~0 and removes transforms, keeping opacity where useful.

## 13. Presence and Transitions

- Page transitions must not delay the next route's usability.
- Exit animations are bounded.
- Presence utilities are shared rather than reimplemented per page.

## 14. Responsive Interaction

- Hover-only information must also be available on focus or in the layout.
- Gesture handlers must not conflict with vertical page scrolling.
- Touch targets are spaced to avoid accidental activation.

## 15. Verification

Keyboard walk-through, pointer, touch (device/emulator), reduced-motion emulation, screen-reader announcements, boundary and empty states, responsive widths, zoom, and no console errors. Static inspection is not behavioural verification.

## 16. Interactive Hover Glow

The shared hover glow is implemented in `src/index.css` and applies to applicable links and buttons across the application.

- **Scope:** `a`, `button:not(:disabled)` and `[role="button"]:not([aria-disabled="true"])`.
- **Pointer capability:** only under `(hover: hover) and (pointer: fine)`; touch devices never receive sticky hover states.
- **Visual treatment:** a restrained, theme-aware box-shadow derived from the semantic accent token. It uses no transform and no size change, so it cannot shift layout.
- **Focus separation:** the glow never replaces the separate `:focus-visible` outline.
- **Disabled controls:** excluded by `:disabled` and `[aria-disabled="true"]`, and remain visibly non-interactive. Custom controls must still implement the actual disabling behaviour (pointer events, focusability); CSS only governs appearance.
- **Reduced motion:** the existing global reduced-motion rule collapses the transition to effectively instant.
- **Exemptions:** disabled controls, non-interactive decorative elements and print output.
- Component-specific hover treatments (button fills, card image scale, filter states) may compose with the glow but must not silently remove it.
