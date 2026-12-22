import { z } from "zod";
import { slug, workflow } from "./inquiry";
import { safeMedia } from "./safety";

export const sections = {
  artigos: {
    title: "Artigos",
    table: "posts",
    kind: "editorial",
    item: "artigo",
  },
  portfolio: {
    title: "Portfólio",
    table: "projects",
    kind: "editorial",
    item: "projeto",
  },
  servicos: {
    title: "Serviços",
    table: "services",
    kind: "service",
    item: "serviço",
  },
  galeria: {
    title: "Galeria",
    table: "gallery_items",
    kind: "gallery",
    item: "imagem",
  },
  comentarios: {
    title: "Comentários",
    table: "comments",
    kind: "inbox",
    item: "comentário",
  },
  orcamentos: {
    title: "Orçamentos",
    table: "quote_requests",
    kind: "inbox",
    item: "orçamento",
  },
  mensagens: {
    title: "Mensagens",
    table: "contact_messages",
    kind: "inbox",
    item: "mensagem",
  },
  newsletter: {
    title: "Newsletter",
    table: "newsletter_subscribers",
    kind: "inbox",
    item: "inscrição",
  },
} as const;
export type Section = keyof typeof sections;
export function isSection(value: string): value is Section {
  return Object.hasOwn(sections, value);
}
export const optionalFlags = ["comments", "newsletter"] as const;
const publicStatus = z.enum(["draft", "published"]);
const text = (max: number, min = 0) => z.string().trim().min(min).max(max);
const media = text(1000).refine(
  safeMedia,
  "Informe uma URL HTTPS ou envie uma imagem.",
);
const date = z.union([z.literal("").transform(() => null), z.iso.date()]);
const index = z.coerce.number().int().min(0).max(10000);
const seo = { seo_title: text(100), seo_description: text(220) };
const editorial = z.object({
  slug,
  title: text(180, 2),
  summary: text(360, 3),
  body: text(60000),
  cover_url: media,
  cover_alt: text(220),
  status: publicStatus,
  ...seo,
});
const coverHasAlt = (item: { cover_alt: string; cover_url: string }) =>
  !item.cover_url || item.cover_alt.length >= 2;
const serviceRef = z.union([z.literal("").transform(() => null), slug]);
export const contentSchemas = {
  artigos: editorial.refine(
    coverHasAlt,
    "Informe o texto alternativo da imagem de capa.",
  ),
  portfolio: editorial
    .extend({
      service_slug: serviceRef,
      location: text(180),
      project_date: date,
    })
    .refine(coverHasAlt, "Informe o texto alternativo da imagem de capa."),
  servicos: z.object({
    slug,
    title: text(180, 2),
    icon: z.enum([
      "clipboard",
      "search",
      "shield",
      "sprout",
      "file",
      "flower",
      "building",
      "tree",
      "mountain",
      "map",
    ]),
    summary: text(500, 3),
    purpose: text(3000, 3),
    audience: text(1500, 3),
    benefits: text(2500, 3).transform((s) =>
      s
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
    sort_order: index,
    status: publicStatus,
    ...seo,
  }),
  galeria: z.object({
    image_url: media.refine(Boolean, "Envie ou informe uma imagem."),
    alt: text(220, 2),
    caption: text(350),
    sort_order: index,
    status: publicStatus,
  }),
};
const https = z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(500)]);
export const settingsSchema = z.object({
  brand: text(80, 2),
  subtitle: text(100, 2),
  name: text(120, 2),
  headline: text(180, 8),
  introduction: text(500, 8),
  about: text(3500, 8),
  logo: media,
  portrait: media,
  email: z.union([z.literal(""), z.email().max(254)]),
  whatsapp: z.string().regex(/^\d{0}$|^\+?\d{11,15}$/),
  instagram: https,
  linkedin: https,
  retention_days: z.coerce.number().int().min(30).max(3650),
});
export const statuses = z.enum(workflow);
export const commentStatuses = z.enum(["pending", "approved", "rejected"]);
export const projectImageSchema = contentSchemas.galeria
  .omit({ status: true })
  .extend({ project_id: z.uuid() });
