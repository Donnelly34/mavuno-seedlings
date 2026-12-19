// Small, concrete accessibility helpers for interactive controls.

/** Minimum WCAG 2.2 AA target size (24x24 CSS px). */
export const TOUCH_TARGET_MIN = 'min-h-6 min-w-6';

/** Preferred comfortable touch target for primary controls (44x44). */
export const TOUCH_TARGET_COMFORTABLE = 'min-h-11 min-w-11';

/**
 * Props for an icon-only button so it always has an accessible name.
 * @param {string} label
 * @param {{ pressed?: boolean, controls?: string, expanded?: boolean }} [state]
 */
export function iconButtonProps(label, state = {}) {
  const props = { type: 'button', 'aria-label': label };

  if (state.pressed !== undefined) props['aria-pressed'] = state.pressed;
  if (state.expanded !== undefined) props['aria-expanded'] = state.expanded;
  if (state.controls) props['aria-controls'] = state.controls;

  return props;
}

/** Decorative icon props: icons next to text must not be announced. */
export const decorativeIconProps = {
  'aria-hidden': true,
  focusable: false,
};
