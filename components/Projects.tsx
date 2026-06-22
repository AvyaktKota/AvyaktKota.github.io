"use client";

import { motion, useReducedMotion } from "framer-motion";
import { projects } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";
import { Reveal } from "./Reveal";
import { stagger } from "@/lib/motion";

/**
 * Flagship projects section. Renders the three rich project cards in a staggered
 * reveal. The section heading uses the shared entrance-reveal; the card list is
 * a staggered container so cards cascade in as the section enters the viewport.
 */
export function Projects() {
  const reduced = useReducedMotion();

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative mx-auto max-w-content scroll-mt-24 px-6 py-28 md:py-36"
    >
      <Reveal className="mb-16 max-w-2xl">
        <p className="eyebrow mb-4 flex items-center gap-2">
          <span className="font-mono text-faint">01</span>
          <span className="inline-block h-px w-8 bg-accent" />
          Selected work
        </p>
        <h2
          id="work-heading"
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl"
        >
          Three systems, one discipline: making language models reliable.
        </h2>
      </Reveal>

      {reduced ? (
        // Static list under reduced motion.
        <div className="flex flex-col gap-6">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      ) : (
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="flex flex-col gap-6"
        >
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </motion.div>
      )}
    </section>
  );
}
