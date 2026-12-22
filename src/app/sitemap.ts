import type { MetadataRoute } from "next";
import { getServices, listEditorial } from "@/lib/db";
import { absolute } from "@/lib/seo";
import { indexable } from "@/lib/env";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexable) return [];
  const [services, posts, projects] = await Promise.all([
    getServices(),
    all("posts"),
    all("projects"),
  ]);
  return [
    "/",
    "/sobre",
    "/servicos",
    "/blog",
    "/portfolio",
    "/galeria",
    "/contato",
    "/solicitar-orcamento",
    "/politica-de-privacidade",
    "/termos-de-uso",
    ...services.map((s) => "/servicos/" + s.slug),
    ...posts.map((p) => "/blog/" + p.slug),
    ...projects.map((p) => "/portfolio/" + p.slug),
  ].map((path) => ({ url: absolute(path) }));
}
async function all(table: "posts" | "projects") {
  const items = [];
  const size = 100;
  for (let offset = 0; ; offset += size) {
    const page = await listEditorial(table, offset, size);
    items.push(...page.items);
    if (items.length >= page.count || page.items.length === 0) return items;
  }
}
