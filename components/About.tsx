"use client";

import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/site";
import { Reveal } from "./Reveal";
import { stagger, staggerChild } from "@/lib/motion";

/**
 * About section: three sentences that frame UCSD AI, the Rana Lab, and
 * AutomatiqGPT as one combined strength rather than two separate tracks.
 * The roles are listed alongside as a compact, scannable index.
 */
export function About() {
  const reduced = useReducedMotion();

  const Sentences = () => (
    <div className="space-y-6">
      {site.about.map((sentence, i) =>
        reduced ? (
          <p
            key={i}
            className="text-pretty text-xl leading-relaxed text-ink/90 sm:text-2xl"
          >
            {sentence}
          </p>
        ) : (
          <motion.p
            key={i}
            variants={staggerChild}
            className="text-pretty text-xl leading-relaxed text-ink/90 sm:text-2xl"
          >
            {sentence}
          </motion.p>
        ),
      )}
    </div>
  );

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative mx-auto max-w-content scroll-mt-24 px-6 py-28 md:py-36"
    >
      <Reveal className="mb-16 max-w-2xl">
        <p className="eyebrow mb-4 flex items-center gap-2">
          <span className="font-mono text-faint">02</span>
          <span className="inline-block h-px w-8 bg-accent" />
          About
        </p>
        <h2
          id="about-heading"
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl"
        >
          One capability, not two tracks.
        </h2>
      </Reveal>

      <div className="grid gap-12 md:grid-cols-[1.6fr_1fr] md:gap-16">
        {/* The three framing sentences, staggered in. */}
        {reduced ? (
          <Sentences />
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <Sentences />
          </motion.div>
        )}

        {/* Compact roles index. */}
        <Reveal className="md:pt-2">
          <p className="eyebrow mb-5">Currently</p>
          <ul className="space-y-5">
            {site.roles.map((role) => (
              <li
                key={role.title}
                className="border-l border-line pl-4 transition-colors hover:border-accent"
              >
                <p className="font-display text-base font-medium text-ink">
                  {role.title}
                </p>
                <p className="font-mono text-sm text-muted">{role.org}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
