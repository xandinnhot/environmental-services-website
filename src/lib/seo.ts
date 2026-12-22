import type { Metadata } from "next";
import { siteUrl } from "./env";
export function pageMeta(
  title: string,
  description: string,
  path: string,
  image?: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      locale: "pt_BR",
      siteName: "Raquel Graffin",
      images: [image || "/images/territorio.webp"],
    },
  };
}
export function absolute(path: string) {
  return new URL(path, siteUrl).href;
}
