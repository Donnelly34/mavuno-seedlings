import { useSyncExternalStore } from 'react';

import { REDUCED_MOTION_QUERY } from '../design/accessibility/motion';

// One matchMedia subscription shared by every consumer. Previously each
// component (including all 53 product cards) created its own MediaQueryList
// and listener; the preference is global, so one native listener is enough.
let mediaQuery = null;
const listeners = new Set();

function getQuery() {
  if (mediaQuery === null && typeof window !== 'undefined' && window.matchMedia) {
    mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  }
  return mediaQuery;
}

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener) {
  const query = getQuery();
  if (!query) return () => {};

  if (listeners.size === 0) {
    query.addEventListener('change', notify);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      query.removeEventListener('change', notify);
    }
  };
}

function getSnapshot() {
  return getQuery()?.matches ?? false;
}

function getServerSnapshot() {
  return false;
}

export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
