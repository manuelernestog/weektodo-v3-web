import {
  RELEASES_API_URL,
  resolveReleasePayload,
  type GithubReleasePayload,
  type ReleaseAssetKey,
  type ResolvedRelease,
} from "../utils/releases";

const CACHE_KEY = "weektodo_latest_release_v1";
const CACHE_TTL_MS = 30 * 60 * 1000;

interface CachedEntry {
  timestamp: number;
  release: ResolvedRelease;
}

function applyRelease(release: ResolvedRelease) {
  const versionEls = document.querySelectorAll<HTMLElement>("[data-release-version]");
  versionEls.forEach((el) => {
    el.textContent = release.version;
  });

  const links = document.querySelectorAll<HTMLAnchorElement>("a[data-release-asset]");
  links.forEach((link) => {
    const key = link.getAttribute("data-release-asset") as ReleaseAssetKey | null;
    if (key && release.assets[key]) {
      link.href = release.assets[key];
    }
  });
}

function readCache(): ResolvedRelease | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry;
    if (
      typeof parsed?.timestamp === "number" &&
      Date.now() - parsed.timestamp < CACHE_TTL_MS &&
      parsed.release?.assets
    ) {
      return parsed.release;
    }
  } catch {
    // Ignore storage errors.
  }
  return null;
}

function writeCache(release: ResolvedRelease) {
  try {
    const entry: CachedEntry = { timestamp: Date.now(), release };
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage errors.
  }
}

async function syncLatestReleaseLinks() {
  const hasTargets =
    document.querySelector("a[data-release-asset]") || document.querySelector("[data-release-version]");
  if (!hasTargets) return;

  const cached = readCache();
  if (cached) {
    applyRelease(cached);
    return;
  }

  try {
    const res = await fetch(RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const data = (await res.json()) as GithubReleasePayload;
    const resolved = resolveReleasePayload(data);
    if (!resolved) return;

    writeCache(resolved);
    applyRelease(resolved);
  } catch {
    // Keep build-time fallback URLs already in the HTML.
  }
}

syncLatestReleaseLinks();
