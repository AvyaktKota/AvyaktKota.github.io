"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/site";
import { ease } from "@/lib/motion";
import { StaticFallback } from "./HeroCanvas";

// Lazy-load the WebGL hero: three.js is code-split out of the initial bundle
// and never runs on the server. A static gradient stands in while it loads.
const HeroCanvas = dynamic(() => import("./HeroCanvas"), {
  ssr: false,
  loading: () => <StaticFallback />,
});

/**
 * Hero section: name, one-line positioning statement, and CTAs.
 *
 * The visual slot currently holds an animated gradient placeholder. It will be
 * swapped for the lazy-loaded WebGL element (HeroCanvas) later. The placeholder
 * is purely decorative (aria-hidden) and freezes under reduced motion.
 */
export function Hero() {
  const reduced = useReducedMotion();

  // Words of the heading animate in on load; reduced motion shows them static.
  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: reduced ? 0 : 28 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden"
    >
      {/* Visual slot: lazy-loaded WebGL particle field (gradient under reduced
          motion / while loading). */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <HeroCanvas />
        {/* Faint technical grid + vignette to keep text legible. */}
        <div className="tech-grid absolute inset-0 opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/20 via-canvas/50 to-canvas" />
      </div>

      <div className="mx-auto w-full max-w-content px-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="max-w-3xl"
        >
          <motion.p
            variants={item}
            className="eyebrow mb-6 flex items-center gap-2"
          >
            <span className="inline-block h-px w-8 bg-accent" />
            {site.role} {"/"} UC San Diego
          </motion.p>

          <motion.h1
            variants={item}
            className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl md:text-7xl"
          >
            {site.name}
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-2xl text-balance font-sans text-xl leading-relaxed text-muted sm:text-2xl"
          >
            {site.positioning}
          </motion.p>

          <motion.div
            variants={item}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <a
              href="#work"
              className="group rounded-md bg-accent px-6 py-3 font-mono text-sm font-medium text-canvas transition-transform hover:-translate-y-0.5"
            >
              View work
              <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">
                {"->"}
              </span>
            </a>
            <a
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-line px-6 py-3 font-mono text-sm text-ink transition-colors hover:border-accent hover:text-accent"
            >
              Resume
            </a>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll affordance. */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="font-mono text-xs uppercase tracking-[0.2em] text-faint"
          >
            Scroll
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
