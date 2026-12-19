import { useCallback, useEffect, useRef, useState } from 'react';

import {
  scrollElementBy,
  scrollElementTo,
} from '../design/behavior/scroll';

/**
 * Native scroll-snap carousel controller.
 * Uses the browser's own scrolling for touch/pointer robustness; JavaScript
 * only adds keyboard navigation and boundary state.
 */
export default function useCarousel({ prefersReduced = false } = {}) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const element = trackRef.current;
    if (!element) return;

    const max = element.scrollWidth - element.clientWidth;
    setCanPrev(element.scrollLeft > 1);
    setCanNext(element.scrollLeft < max - 1);
  }, []);

  useEffect(() => {
    const element = trackRef.current;
    if (!element) return undefined;

    update();
    element.addEventListener('scroll', update, { passive: true });

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(update)
        : null;
    observer?.observe(element);

    window.addEventListener('resize', update);
    const settle = setTimeout(update, 150);

    return () => {
      element.removeEventListener('scroll', update);
      observer?.disconnect();
      window.removeEventListener('resize', update);
      clearTimeout(settle);
    };
  }, [update]);

  const scrollByPage = useCallback(
    (direction) => {
      scrollElementBy(trackRef.current, direction, { prefersReduced });
    },
    [prefersReduced]
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (event.target !== event.currentTarget) return;
      const element = trackRef.current;
      if (!element) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        scrollByPage(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        scrollByPage(-1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        scrollElementTo(element, 0, { prefersReduced });
      } else if (event.key === 'End') {
        event.preventDefault();
        scrollElementTo(element, element.scrollWidth, { prefersReduced });
      }
    },
    [prefersReduced, scrollByPage]
  );

  return { trackRef, canPrev, canNext, scrollByPage, handleKeyDown };
}
