import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://weektodo.me/",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es", "fr", "de", "it", "ja", "ko", "pt", "ru", "tr", "uk", "zh", "hi"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/404") && !page.includes("/sponsorship-form-sended"),
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          es: "es",
          fr: "fr",
          de: "de",
          it: "it",
          ja: "ja",
          ko: "ko",
          pt: "pt",
          ru: "ru",
          tr: "tr",
          uk: "uk",
          zh: "zh",
          hi: "hi",
        },
      },
    }),
  ],
});
