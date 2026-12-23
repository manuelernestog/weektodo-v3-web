export const GITHUB_REPO = "manuelernestog/weektodo";
export const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
export const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases`;
export const LATEST_RELEASE_PAGE_URL = `${RELEASES_PAGE_URL}/latest`;

export const RELEASE_ASSET_PATTERNS = {
  windows_x64_exe: /_x64-setup\.exe$/i,
  windows_x64_msi: /_x64_.*\.msi$/i,
  windows_arm64_exe: /_arm64-setup\.exe$/i,
  windows_arm64_msi: /_arm64_.*\.msi$/i,
  macos_arm64_dmg: /_aarch64\.dmg$/i,
  macos_x64_dmg: /_x64\.dmg$/i,
  linux_x64_deb: /_amd64\.deb$/i,
  linux_x64_rpm: /\.x86_64\.rpm$/i,
  linux_x64_appimage: /_amd64\.AppImage$/i,
  linux_arm64_deb: /_arm64\.deb$/i,
  linux_arm64_rpm: /\.aarch64\.rpm$/i,
  linux_arm64_appimage: /_aarch64\.AppImage$/i,
  android_apk: /-android\.apk$/i,
} as const;

export type ReleaseAssetKey = keyof typeof RELEASE_ASSET_PATTERNS;

export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

export interface GithubReleasePayload {
  tag_name?: string;
  assets?: ReleaseAsset[];
}

export interface ResolvedRelease {
  version: string;
  tag: string;
  assets: Record<ReleaseAssetKey, string>;
}

const FALLBACK_TAG = "v3.0.0";
const FALLBACK_BASE = `${RELEASES_PAGE_URL}/download/${FALLBACK_TAG}`;

const FALLBACK_RELEASE: ResolvedRelease = {
  version: "3.0.0",
  tag: FALLBACK_TAG,
  assets: {
    windows_x64_exe: `${FALLBACK_BASE}/WeekToDo_3.0.0_x64-setup.exe`,
    windows_x64_msi: `${FALLBACK_BASE}/WeekToDo_3.0.0_x64_en-US.msi`,
    windows_arm64_exe: `${FALLBACK_BASE}/WeekToDo_3.0.0_arm64-setup.exe`,
    windows_arm64_msi: `${FALLBACK_BASE}/WeekToDo_3.0.0_arm64_en-US.msi`,
    macos_arm64_dmg: `${FALLBACK_BASE}/WeekToDo_3.0.0_aarch64.dmg`,
    macos_x64_dmg: `${FALLBACK_BASE}/WeekToDo_3.0.0_x64.dmg`,
    linux_x64_deb: `${FALLBACK_BASE}/WeekToDo_3.0.0_amd64.deb`,
    linux_x64_rpm: `${FALLBACK_BASE}/WeekToDo-3.0.0-1.x86_64.rpm`,
    linux_x64_appimage: `${FALLBACK_BASE}/WeekToDo_3.0.0_amd64.AppImage`,
    linux_arm64_deb: `${FALLBACK_BASE}/WeekToDo_3.0.0_arm64.deb`,
    linux_arm64_rpm: `${FALLBACK_BASE}/WeekToDo-3.0.0-1.aarch64.rpm`,
    linux_arm64_appimage: `${FALLBACK_BASE}/WeekToDo_3.0.0_aarch64.AppImage`,
    android_apk: `${FALLBACK_BASE}/WeekToDo-v3.0.0-android.apk`,
  },
};

export function resolveReleasePayload(data: GithubReleasePayload): ResolvedRelease | null {
  if (typeof data.tag_name !== "string" || !Array.isArray(data.assets)) {
    return null;
  }

  const tag = data.tag_name;
  const version = tag.replace(/^v/i, "");
  const major = Number.parseInt(version.split(".")[0] ?? "", 10);
  if (Number.isNaN(major) || major < 3) {
    return null;
  }

  const assets = {} as Record<ReleaseAssetKey, string>;

  for (const key of Object.keys(RELEASE_ASSET_PATTERNS) as ReleaseAssetKey[]) {
    const pattern = RELEASE_ASSET_PATTERNS[key];
    const match = data.assets.find(
      (asset) =>
        typeof asset?.name === "string" &&
        typeof asset?.browser_download_url === "string" &&
        pattern.test(asset.name)
    );
    assets[key] = match ? match.browser_download_url : LATEST_RELEASE_PAGE_URL;
  }

  return { version, tag, assets };
}

let cachedRelease: ResolvedRelease | null = null;

export async function getLatestRelease(): Promise<ResolvedRelease> {
  if (cachedRelease !== null) return cachedRelease;

  try {
    const res = await fetch(RELEASES_API_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "weektodo-web",
      },
      signal: AbortSignal.timeout(4000),
    });

    if (res.ok) {
      const data = (await res.json()) as GithubReleasePayload;
      const resolved = resolveReleasePayload(data);
      if (resolved) {
        cachedRelease = resolved;
        return cachedRelease;
      }
    }
  } catch {
    // Fallback to last known release URLs below.
  }

  cachedRelease = FALLBACK_RELEASE;
  return cachedRelease;
}
