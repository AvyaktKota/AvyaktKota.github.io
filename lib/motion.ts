import type { Variants } from "framer-motion";

/**
 * Shared motion variants. Components read these so timing/easing stay uniform.
 * Every consumer pairs these with `useReducedMotion()` and falls back to a
 * static state when the user prefers reduced motion.
 */

// Custom cubic-bezier: a controlled, engineered ease (no bouncy overshoot).
export const ease = [0.22, 1, 0.36, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.8, ease } },
};

/** Parent that staggers its children's entrance. */
export const stagger: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

/** Child meant to be used inside a `stagger` parent. */
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};
