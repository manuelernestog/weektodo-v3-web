let cachedStars: string | null = null;

export function formatStarCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

export async function getGithubStars(): Promise<string> {
  if (cachedStars !== null) return cachedStars;

  try {
    const res = await fetch("https://api.github.com/repos/manuelernestog/weektodo", {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "weektodo-web",
      },
      signal: AbortSignal.timeout(4000),
    });

    if (res.ok) {
      const data = (await res.json()) as { stargazers_count?: unknown };
      if (typeof data.stargazers_count === "number" && data.stargazers_count > 0) {
        cachedStars = formatStarCount(data.stargazers_count);
        return cachedStars;
      }
    }
  } catch {
    // fallback below
  }

  cachedStars = "2.2k";
  return cachedStars;
}
