# Pradyun Kotcherelakota, Portfolio

Personal developer portfolio for Pradyun Kotcherelakota, an AI engineer building
reliable LLM systems with a domain moat in cancer genomics.

**Live:** https://avyaktkota.github.io

A single-page, dark, high-contrast technical site with a WebGL hero, scroll-linked
motion, and a project grid driven by live GitHub data at build time.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router) with static export (`output: "export"`) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Smooth scroll | Lenis |
| WebGL | React Three Fiber + three.js |
| Hosting | GitHub Pages via GitHub Actions |

## Highlights

- **WebGL hero:** a living neural network of ~110 nodes wired to nearest
  neighbors. Signals travel the edges in real time, firing nodes and cascading
  activation in waves. Hovering fires the nearest node; the structure slowly
  orbits and reacts to the pointer. Rendered with cheap additive glow (no
  post-processing) and lazy-loaded so three.js stays out of the initial bundle.
- **Motion with intent:** scroll-linked progress bar, staggered entrance
  reveals, and real hover feedback. Everything is fully disabled under
  `prefers-reduced-motion`, where the hero falls back to a static gradient.
- **Live project grid:** the "Other work" section fetches public repos from the
  GitHub API at build time, so no client-side requests and no API token.
- **Accessible by construction:** semantic landmarks, skip-to-content link,
  visible focus states, keyboard-operable navigation, and alt text.
- **SEO ready:** full metadata, Open Graph, and Twitter card tags, plus a static
  1200x630 social image.

## Project structure

```
app/
  layout.tsx        Root layout: fonts, metadata, Open Graph, Lenis provider
  page.tsx          Single page; fetches GitHub repos and assembles sections
  globals.css       Tailwind layers, design tokens, reduced-motion rules
components/
  Nav.tsx           Anchored nav with active-section tracking
  ScrollProgress.tsx
  Hero.tsx          Hero copy + CTAs; lazy-mounts the WebGL canvas
  HeroCanvas.tsx    The neural-network WebGL scene (R3F + custom shaders)
  Projects.tsx      Flagship project section
  ProjectCard.tsx   Rich card: problem, build, stack, links
  About.tsx
  OtherWork.tsx     GitHub-driven repo grid (server component)
  Contact.tsx
  Footer.tsx
  Reveal.tsx        Reusable scroll-reveal wrapper
lib/
  site.ts           Identity, links, and shared copy
  projects.ts       Flagship project data
  github.ts         Build-time GitHub repo fetch
  motion.ts         Shared Framer Motion variants
providers/
  LenisProvider.tsx Smooth scroll (disabled under reduced motion)
public/
  resume.pdf        Resume
  og.png            Static Open Graph image (1200x630)
  .nojekyll         Tells GitHub Pages to serve _next/ as-is
.github/workflows/
  deploy.yml        Build the static export and publish to GitHub Pages
```

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run build    # static export to ./out
npm run lint
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs
`next build` (static export to `out/`) and publishes it to GitHub Pages. The
repo is configured as a user site (`AvyaktKota.github.io`), so it serves at the
domain root with no `basePath`.

To deploy manually, run the workflow from the Actions tab, or push any commit to
`main`.

## Customization

- **Identity and links:** edit `lib/site.ts`.
- **Flagship projects:** edit `lib/projects.ts` (add a `repo` or `demo` URL to
  flip a card from its "Building" state to live links).
- **Other work grid:** driven automatically by public repos under the
  `githubUser` set in `lib/site.ts`.

### Regenerating the social image

`public/og.png` is a static snapshot so GitHub Pages serves it with the correct
`image/png` content type. If the name or positioning line changes, regenerate it
by temporarily restoring a `next/og` image route, running `npm run build`, and
copying the generated image over `public/og.png`.

## Accessibility and performance

- Mobile-first and responsive.
- `prefers-reduced-motion` is honored everywhere: Lenis, Framer Motion, and the
  WebGL hero all fall back to static states.
- The WebGL hero is lazy-loaded and its render loop parks when off-screen; the
  device pixel ratio is clamped to protect fill rate.

## License

All rights reserved. Personal portfolio; not licensed for reuse.
