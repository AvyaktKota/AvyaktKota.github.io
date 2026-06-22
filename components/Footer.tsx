import { site } from "@/lib/site";

/**
 * Minimal footer: a back-to-top anchor, a short build note, and the year.
 * Static server component, no client JS.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-content flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="font-mono text-sm font-medium text-ink transition-colors hover:text-accent"
          >
            <span className="text-accent">{"// "}</span>
            {site.name}
          </a>
        </div>

        <p className="font-mono text-xs leading-relaxed text-faint">
          Built with Next.js, TypeScript, and Three.js. {year}.
        </p>

        <a
          href="#top"
          className="font-mono text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-accent"
        >
          Back to top {"^"}
        </a>
      </div>
    </footer>
  );
}
