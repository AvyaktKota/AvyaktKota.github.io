"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Project } from "@/lib/projects";
import { staggerChild } from "@/lib/motion";

/**
 * Rich project card: problem, what was built, real stack, and links.
 * While a project is "building" it shows a status pill instead of dead links.
 * The card lifts subtly on hover (real feedback, not decoration) and animates
 * in as a staggered child of the Projects container. Static under reduced motion.
 */
export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const reduced = useReducedMotion();

  const inner = (
    <article className="group relative overflow-hidden rounded-xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-accent/50 sm:p-8 md:p-10">
      {/* Accent wash that fades in on hover. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,225,200,0.06),transparent_55%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative grid gap-8 md:grid-cols-[1fr_1.4fr]">
        {/* Left column: index, name, status. */}
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="font-mono text-sm text-faint">
              {String(index + 1).padStart(2, "0")}
            </span>
            <StatusPill status={project.status} />
          </div>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {project.name}
          </h3>

          {/* Links / building state. */}
          <div className="mt-6 flex flex-wrap gap-3">
            {project.repo ? (
              <CardLink href={project.repo} label="Repository" />
            ) : (
              <span className="inline-flex items-center gap-2 rounded-md border border-dashed border-line px-3 py-2 font-mono text-xs text-faint">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Repo coming soon
              </span>
            )}
            {project.demo && <CardLink href={project.demo} label="Live demo" />}
          </div>
        </div>

        {/* Right column: problem, what was built, stack. */}
        <div className="space-y-6">
          <div>
            <p className="eyebrow mb-2">Problem</p>
            <p className="text-base leading-relaxed text-muted">
              {project.problem}
            </p>
          </div>
          <div>
            <p className="eyebrow mb-2">What I built</p>
            <p className="text-base leading-relaxed text-ink/90">
              {project.built}
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Stack</p>
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-line bg-elevated px-2.5 py-1 font-mono text-xs text-muted"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );

  if (reduced) return inner;

  return (
    <motion.div
      variants={staggerChild}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {inner}
    </motion.div>
  );
}

/** Small status indicator: "building" while a project is in progress. */
function StatusPill({ status }: { status: Project["status"] }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated px-2.5 py-1 font-mono text-xs text-muted">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
      Building
    </span>
  );
}

/** Outbound link styled as a quiet button with a moving arrow on hover. */
function CardLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 font-mono text-xs text-ink transition-colors hover:border-accent hover:text-accent"
    >
      {label}
      <span className="inline-block transition-transform group-hover/link:translate-x-0.5">
        {"->"}
      </span>
    </a>
  );
}
