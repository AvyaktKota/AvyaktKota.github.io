import type { Repo } from "@/lib/github";
import { site } from "@/lib/site";
import { Reveal } from "./Reveal";

/**
 * "Other work" grid. Renders a compact card per public repo. Repos are fetched
 * at build time in the page (server side) and passed in, so there are no
 * client-side API calls. If the fetch returned nothing, the section degrades to
 * a single link out to the GitHub profile rather than an empty void.
 *
 * This is a server component: static markup, no client JS. The Reveal wrappers
 * are the only interactive (client) pieces.
 */
export function OtherWork({ repos }: { repos: Repo[] }) {
  return (
    <section
      id="more"
      aria-labelledby="more-heading"
      className="relative mx-auto max-w-content scroll-mt-24 px-6 py-28 md:py-36"
    >
      <Reveal className="mb-16 max-w-2xl">
        <p className="eyebrow mb-4 flex items-center gap-2">
          <span className="font-mono text-faint">03</span>
          <span className="inline-block h-px w-8 bg-accent" />
          Other work
        </p>
        <h2
          id="more-heading"
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl"
        >
          More from the workbench.
        </h2>
      </Reveal>

      {repos.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {repos.map((repo, i) => (
            <Reveal as="li" key={repo.name} amount={0.2}>
              <RepoCard repo={repo} index={i} />
            </Reveal>
          ))}
        </ul>
      ) : (
        <Reveal>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-line px-5 py-3 font-mono text-sm text-ink transition-colors hover:border-accent hover:text-accent"
          >
            Browse all repositories on GitHub
            <span aria-hidden="true">{"->"}</span>
          </a>
        </Reveal>
      )}
    </section>
  );
}

/** A single repository card: name, description, language, and stars. */
function RepoCard({ repo, index }: { repo: Repo; index: number }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-colors duration-300 hover:border-accent/50"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-xs text-faint">
          {String(index + 1).padStart(2, "0")}
        </span>
        {repo.stars > 0 && (
          <span className="font-mono text-xs text-muted">
            {repo.stars} {"★"}
          </span>
        )}
      </div>

      <h3 className="font-display text-lg font-medium text-ink transition-colors group-hover:text-accent">
        {repo.name}
      </h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {repo.description ?? "No description provided."}
      </p>

      {repo.language && (
        <div className="mt-4 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-accent"
          />
          <span className="font-mono text-xs text-muted">{repo.language}</span>
        </div>
      )}
    </a>
  );
}
