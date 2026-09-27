// src/hooks/useCountUp.js
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

export default function useCountUp(target, duration = 2, startCounting = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!startCounting || !isInView) return;
    let start = 0;
    const increment = target / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target, duration, startCounting]);

  return { count, ref };
}

/**
 * FOR COMPARISON PURPOSES
 * 
 * 
 * 
```js
// src/hooks/useCountUp.js
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

export default function useCountUp(target, duration = 2, startCounting = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!startCounting || !isInView) return;
    let start = 0;
    const increment = target / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target, duration, startCounting]);

  return { count, ref };
}
 * 
 * 
 */