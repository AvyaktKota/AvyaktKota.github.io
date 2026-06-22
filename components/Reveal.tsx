"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { fadeUp } from "@/lib/motion";

interface RevealProps {
  children: React.ReactNode;
  variants?: Variants;
  className?: string;
  /** Render as a different element (e.g. "li", "section"). */
  as?: "div" | "section" | "li" | "article" | "header";
  /** Fraction of the element visible before it animates in. */
  amount?: number;
}

/**
 * Entrance-reveal wrapper. Animates once when scrolled into view, and becomes
 * a no-op static element under prefers-reduced-motion.
 */
export function Reveal({
  children,
  variants = fadeUp,
  className,
  as = "div",
  amount = 0.3,
}: RevealProps) {
  const reduced = useReducedMotion();
  const MotionTag = motion[as];

  if (reduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </MotionTag>
  );
}
