export interface LocaleInfo {
  code: string;
  name: string;
}

export const DEFAULT_LOCALE = "en";

export const LOCALES: LocaleInfo[] = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "it", name: "Italiano" },
  { code: "pt", name: "Português" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "ru", name: "Русский" },
  { code: "hi", name: "हिंदी" },
  { code: "tr", name: "Türkçe" },
  { code: "uk", name: "українська" },
  { code: "zh", name: "中文" },
];

export const NON_DEFAULT_LOCALES = LOCALES.filter((l) => l.code !== DEFAULT_LOCALE).map((l) => l.code);

type LocaleDict = Record<string, unknown>;

const localeModules = import.meta.glob<{ default: LocaleDict }>("../locales/*.json", { eager: true });

const translations: Record<string, LocaleDict> = {};
for (const [path, mod] of Object.entries(localeModules)) {
  const match = path.match(/\/([^/]+)\.json$/);
  if (match) {
    translations[match[1]] = mod.default;
  }
}

function resolveKey(dict: LocaleDict | undefined, key: string): unknown {
  if (!dict) return undefined;
  const parts = key.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === "object" && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return current;
}

export function useTranslations(lang: string = DEFAULT_LOCALE) {
  const activeDict = translations[lang] ?? translations[DEFAULT_LOCALE];
  const fallbackDict = translations[DEFAULT_LOCALE];

  function t(key: string): string {
    const val = resolveKey(activeDict, key) ?? resolveKey(fallbackDict, key);
    if (typeof val === "string") return val;
    return key;
  }

  function tList(key: string): string[] {
    const val = resolveKey(activeDict, key) ?? resolveKey(fallbackDict, key);
    if (Array.isArray(val)) return val.map(String);
    return [];
  }

  return { t, tList };
}

export function localizePath(path: string, lang: string = DEFAULT_LOCALE): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (lang === DEFAULT_LOCALE) {
    return normalized;
  }
  if (normalized === "/") {
    return `/${lang}/`;
  }
  return `/${lang}${normalized}`;
}

export function getLangFromUrl(url: URL): string {
  const [, firstSegment] = url.pathname.split("/");
  if (firstSegment && LOCALES.some((l) => l.code === firstSegment)) {
    return firstSegment;
  }
  return DEFAULT_LOCALE;
}
