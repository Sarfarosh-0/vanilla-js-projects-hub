import type { MetaDescriptor } from "react-router";
import { siteUrl } from "./base";

export const SITE_NAME = "Vanilla JS Projects Hub";
export const OG_IMAGE_URL = siteUrl("og-image-v2.png");
export const OG_IMAGE_TYPE = "image/png";
export const OG_IMAGE_WIDTH = "1200";
export const OG_IMAGE_HEIGHT = "630";
export const OG_IMAGE_ALT =
  "Vanilla JS Projects Hub — learn, build, and contribute with open-source JavaScript projects";

export const NOT_FOUND_TITLE = "Page not found — Vanilla JS Projects Hub";
export const NOT_FOUND_DESCRIPTION =
  "The page you were looking for does not exist or may have moved on the Vanilla JS Projects Hub.";

/** Metadata for the missing-page route: no canonical, social URL, or schema. */
export function buildNotFoundMeta(): MetaDescriptor[] {
  return [
    { title: NOT_FOUND_TITLE },
    { name: "description", content: NOT_FOUND_DESCRIPTION },
    { name: "robots", content: "noindex" },
  ];
}

export interface PageMetaOptions {
  title: string;
  description: string;
  canonicalPath: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
}

/** Shared title, description, canonical, Open Graph, and Twitter tags. */
export function buildPageMeta({
  title,
  description,
  canonicalPath,
  ogTitle = title,
  ogDescription = description,
  twitterTitle = title,
  twitterDescription = description,
}: PageMetaOptions): MetaDescriptor[] {
  const url = siteUrl(canonicalPath);

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: ogTitle },
    { property: "og:description", content: ogDescription },
    { property: "og:url", content: url },
    { property: "og:image", content: OG_IMAGE_URL },
    { property: "og:image:type", content: OG_IMAGE_TYPE },
    { property: "og:image:width", content: OG_IMAGE_WIDTH },
    { property: "og:image:height", content: OG_IMAGE_HEIGHT },
    { property: "og:image:alt", content: OG_IMAGE_ALT },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: twitterTitle },
    { name: "twitter:description", content: twitterDescription },
    { name: "twitter:image", content: OG_IMAGE_URL },
    { name: "twitter:image:alt", content: OG_IMAGE_ALT },
  ];
}
