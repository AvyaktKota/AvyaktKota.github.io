import { site } from "@/lib/site";
import { Reveal } from "./Reveal";

/**
 * Contact section: the four ways to reach or verify me (GitHub, LinkedIn,
 * email, resume) as large, keyboard-navigable rows. Server component; the only
 * client piece is the Reveal entrance wrapper.
 */
const channels = [
  { label: "GitHub", value: site.githubUser, href: site.github, external: true },
  {
    label: "LinkedIn",
    value: "in/pradyunk",
    href: site.linkedin,
    external: true,
  },
  {
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
    external: false,
  },
  { label: "Resume", value: "PDF", href: site.resume, external: true },
];

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative mx-auto max-w-content scroll-mt-24 px-6 py-28 md:py-36"
    >
      <Reveal className="mb-12 max-w-2xl">
        <p className="eyebrow mb-4 flex items-center gap-2">
          <span className="font-mono text-faint">04</span>
          <span className="inline-block h-px w-8 bg-accent" />
          Contact
        </p>
        <h2
          id="contact-heading"
          className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl"
        >
          Let us build something reliable.
        </h2>
      </Reveal>

      <ul className="border-t border-line">
        {channels.map((c) => (
          <Reveal as="li" key={c.label} amount={0.4}>
            <a
              href={c.href}
              {...(c.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="group flex items-center justify-between gap-4 border-b border-line py-6 transition-colors hover:bg-surface/60"
            >
              <span className="flex items-baseline gap-4 sm:gap-6">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-faint">
                  {c.label}
                </span>
                <span className="font-display text-xl text-ink transition-colors group-hover:text-accent sm:text-2xl">
                  {c.value}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="font-mono text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
              >
                {"->"}
              </span>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
