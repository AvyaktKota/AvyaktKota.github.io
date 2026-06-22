/** Single source of truth for identity, links, and copy reused across the site. */
export const site = {
  name: "Pradyun Kotcherelakota",
  role: "AI Engineer",
  positioning:
    "I build reliable LLM systems, with a domain moat in cancer genomics.",
  // No em-dashes anywhere in site copy, by request.
  about: [
    "As a first-year AI student at UC San Diego, I treat reliability as the core engineering problem of working with language models.",
    "As the sole student running ML pipelines at the Rana Lab, I work in cancer genomics where a wrong answer is unacceptable, which is the standard I bring to LLM systems.",
    "As a Backend Engineering Resident at AutomatiqGPT, I turn that standard into production infrastructure, so research rigor and engineering are one capability, not two tracks.",
  ],
  roles: [
    { title: "Backend Engineering Resident", org: "AutomatiqGPT" },
    { title: "Undergraduate Researcher", org: "UCSD Rana Lab" },
    { title: "B.S. Artificial Intelligence", org: "UC San Diego" },
  ],
  github: "https://github.com/AvyaktKota",
  githubUser: "AvyaktKota",
  linkedin: "https://www.linkedin.com/in/pradyunk",
  email: "akotcherelakota@ucsd.edu",
  resume: "/resume.pdf",
  // Public site URL. Used as metadataBase to resolve absolute OG/canonical URLs,
  // so it must match where the site is actually served.
  url: "https://avyaktkota.github.io",
} as const;
