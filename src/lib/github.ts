import { z } from "zod";

export const GITHUB_LOGIN = "chezca-v";

const userSchema = z.object({
  public_repos: z.number(),
  followers: z.number(),
  html_url: z.url(),
});
const reposSchema = z.array(
  z.object({
    name: z.string(),
    html_url: z.url(),
    description: z.string().nullable(),
    language: z.string().nullable(),
    stargazers_count: z.number(),
    fork: z.boolean(),
    pushed_at: z.string().nullable(),
  }),
);
const contributionsSchema = z.object({
  data: z.object({
    user: z.object({
      contributionsCollection: z.object({
        contributionCalendar: z.object({ totalContributions: z.number() }),
      }),
    }),
  }),
});

export type GithubStats = {
  profileUrl: string;
  publicRepos: number;
  followers: number;
  // Null without a token: the contribution count needs the GraphQL API.
  contributionsLastYear: number | null;
  languages: { name: string; repos: number }[];
  repos: {
    name: string; url: string; description: string | null; language: string | null;
    stars: number; isFork: boolean; pushedAt: string | null;
  }[];
  fetchedAt: string;
};

export async function fetchGithubStats(options: {
  token?: string;
  fetchImpl?: typeof fetch;
  login?: string;
}): Promise<GithubStats> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const login = options.login ?? GITHUB_LOGIN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
  };
  const get = async (path: string) => {
    const response = await fetchImpl(`https://api.github.com${path}`, {
      headers,
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`github status ${response.status}`);
    return response.json();
  };

  const [user, repos] = await Promise.all([
    get(`/users/${login}`).then((data) => userSchema.parse(data)),
    get(`/users/${login}/repos?per_page=100&sort=pushed`).then((data) => reposSchema.parse(data)),
  ]);

  let contributions: number | null = null;
  if (options.token) {
    try {
      const response = await fetchImpl("https://api.github.com/graphql", {
        method: "POST",
        headers,
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          query: `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions } } } }`,
          variables: { login },
        }),
      });
      if (response.ok) {
        contributions = contributionsSchema.parse(await response.json()).data.user
          .contributionsCollection.contributionCalendar.totalContributions;
      }
    } catch {
      contributions = null;
    }
  }

  const owned = repos.filter((repo) => !repo.fork);
  const languageCounts = new Map<string, number>();
  for (const repo of owned) {
    if (repo.language) languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
  }

  return {
    profileUrl: user.html_url,
    publicRepos: user.public_repos,
    followers: user.followers,
    contributionsLastYear: contributions,
    languages: [...languageCounts].map(([name, count]) => ({ name, repos: count })).sort((a, b) => b.repos - a.repos).slice(0, 8),
    // Forks are listed but flagged so the page can state personal contribution.
    repos: repos.slice(0, 12).map((repo) => ({
      name: repo.name, url: repo.html_url, description: repo.description, language: repo.language,
      stars: repo.stargazers_count, isFork: repo.fork, pushedAt: repo.pushed_at,
    })),
    fetchedAt: new Date().toISOString(),
  };
}
