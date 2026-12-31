function publicUrl(value: string | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export const siteConfig = {
  appSiteUrl: publicUrl(import.meta.env.VITE_APP_SITE_URL),
  appUrl: publicUrl(import.meta.env.VITE_APP_URL),
  description: "Ohhike — yazılımcılar için hareket, spor ve beslenme takibi.",
  name: "Ohhike",
  ogImagePath: "/assets/og-ohhike.png",
  siteUrl: publicUrl(import.meta.env.VITE_LANDING_SITE_URL),
  title: "Ohhike — Yazılımcılar için hareket takibi",
} as const;
