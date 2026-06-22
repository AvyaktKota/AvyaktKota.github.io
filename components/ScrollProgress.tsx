"use client";

import {
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";

/**
 * Thin scroll-linked progress bar pinned to the top of the viewport.
 * Under reduced motion it renders nothing (the bar is decorative).
 */
export function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 top-0 z-[60] h-px w-full origin-left bg-accent"
      style={{ scaleX }}
    />
  );
}
