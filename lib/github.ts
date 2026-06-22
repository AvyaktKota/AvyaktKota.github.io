import { site } from "./site";

/** Shape we keep from the GitHub REST response for the "Other work" grid. */
export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  updatedAt: string;
}

interface GitHubRepoResponse {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  updated_at: string;
  fork: boolean;
  archived: boolean;
}

/**
 * Fetch public, non-fork repos at build time. Uses Next's fetch cache with a
 * daily revalidate so the grid stays fresh without any client-side calls or
 * a token (public data only). Failures degrade to an empty grid, never a crash.
 */
export async function getRepos(): Promise<Repo[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${site.githubUser}/repos?per_page=100&sort=updated`,
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 60 * 60 * 24 },
      },
    );

    if (!res.ok) return [];

    const data: GitHubRepoResponse[] = await res.json();

    return data
      .filter((r) => !r.fork && !r.archived)
      .sort(
        (a, b) =>
          b.stargazers_count - a.stargazers_count ||
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      )
      .map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        url: r.html_url,
        updatedAt: r.updated_at,
      }));
  } catch {
    return [];
  }
}
