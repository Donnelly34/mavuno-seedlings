// src/hooks/usePageTransition.js
import useReducedMotion from './useReducedMotion';

const transitionProps = {
  duration: 0.7,
  ease: [0.22, 1, 0.36, 1], // cubic-bezier for smooth, luxurious feel
};

export default function usePageTransition() {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return {
      initial: false,
      animate: false,
      exit: false,
    };
  }

  return {
    initial: { opacity: 0, y: 40, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: transitionProps,
    },
    exit: { opacity: 0, y: -40, scale: 0.98, transition: { duration: 0.5 } },
  };
}