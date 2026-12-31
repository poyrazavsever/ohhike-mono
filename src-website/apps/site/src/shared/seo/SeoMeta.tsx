import { useEffect } from "react";

import { siteConfig } from "@/config/site";

function setMeta(name: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.name = name;
    document.head.append(element);
  }
  element.content = content;
}

function setPropertyMeta(property: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.append(element);
  }
  element.content = content;
}

export function SeoMeta() {
  useEffect(() => {
    document.title = siteConfig.title;
    setMeta("description", siteConfig.description);
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", siteConfig.title);
    setMeta("twitter:description", siteConfig.description);
    setPropertyMeta("og:type", "website");
    setPropertyMeta("og:locale", "tr_TR");
    setPropertyMeta("og:site_name", siteConfig.name);
    setPropertyMeta("og:title", siteConfig.title);
    setPropertyMeta("og:description", siteConfig.description);
    setPropertyMeta("og:image:alt", "Yeşil tepeler ve yürüyüş yoluyla Ohhike marka görseli");

    if (!siteConfig.siteUrl) return;

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    const canonicalUrl = `${siteConfig.siteUrl}/`;
    canonical.href = canonicalUrl;
    setPropertyMeta("og:url", canonicalUrl);
    setPropertyMeta("og:image", `${siteConfig.siteUrl}${siteConfig.ogImagePath}`);
    setMeta("twitter:image", `${siteConfig.siteUrl}${siteConfig.ogImagePath}`);
  }, []);

  return null;
}
