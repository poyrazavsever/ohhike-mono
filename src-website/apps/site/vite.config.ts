import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react";
import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";

function normalizePublicUrl(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

function publicMetadataPlugin(siteUrl: string | null): Plugin {
  const imageUrl = siteUrl ? `${siteUrl}/assets/og-ohhike.png` : null;

  return {
    generateBundle() {
      const robots = ["User-agent: *", "Allow: /"];
      if (siteUrl) robots.push(`Sitemap: ${siteUrl}/sitemap.xml`);
      this.emitFile({ fileName: "robots.txt", source: `${robots.join("\n")}\n`, type: "asset" });

      if (siteUrl) {
        this.emitFile({
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc></url>\n</urlset>\n`,
          type: "asset",
        });
      }
    },
    name: "ohhike-public-metadata",
    transformIndexHtml() {
      if (!siteUrl || !imageUrl) return [];
      return [
        {
          attrs: { href: `${siteUrl}/`, rel: "canonical" },
          tag: "link",
          tagInjectTo: "head",
          voidTag: true,
        },
        {
          attrs: { content: siteUrl, property: "og:url" },
          tag: "meta",
          tagInjectTo: "head",
          voidTag: true,
        },
        {
          attrs: { content: imageUrl, property: "og:image" },
          tag: "meta",
          tagInjectTo: "head",
          voidTag: true,
        },
        {
          attrs: {
            content: "Yeşil tepeler ve yürüyüş yoluyla Ohhike marka görseli",
            property: "og:image:alt",
          },
          tag: "meta",
          tagInjectTo: "head",
          voidTag: true,
        },
        {
          attrs: { content: imageUrl, name: "twitter:image" },
          tag: "meta",
          tagInjectTo: "head",
          voidTag: true,
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const envDir = fileURLToPath(new URL("../../..", import.meta.url));
  const environment = loadEnv(mode, envDir, "VITE_");
  const siteUrl = normalizePublicUrl(environment.VITE_LANDING_SITE_URL);

  return {
    envDir,
    plugins: [react(), publicMetadataPlugin(siteUrl)],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      host: "127.0.0.1",
      port: 5174,
      strictPort: true,
    },
    preview: {
      host: "127.0.0.1",
      port: 4174,
      strictPort: true,
    },
    test: {
      css: true,
      // Tests must not depend on the developer's local .env file.
      env: { VITE_APP_URL: "", VITE_APP_SITE_URL: "", VITE_LANDING_SITE_URL: "" },
      environment: "jsdom",
      globals: true,
      setupFiles: "./src/test/setup.ts",
    },
  };
});
