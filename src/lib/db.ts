import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  defaultSettings,
  initialServices,
  type Settings,
  type Service,
} from "./content";
import { supabaseUrl, publishableKey } from "./env";

const publicClient =
  supabaseUrl && publishableKey
    ? createClient(supabaseUrl, publishableKey, {
        auth: { persistSession: false },
      })
    : null;
export function anonymousClient() {
  return publicClient;
}
export function serverWriter() {
  const key = process.env.SUPABASE_SECRET_KEY;
  return supabaseUrl && key
    ? createClient(supabaseUrl, key, { auth: { persistSession: false } })
    : null;
}
export const sessionClient = cache(async () => {
  if (!supabaseUrl || !publishableKey) return null;
  const jar = await cookies();
  return createServerClient(supabaseUrl, publishableKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        try {
          items.forEach(({ name, value, options }) =>
            jar.set(name, value, options),
          );
        } catch {
          /* Server Components read cookies. The proxy refreshes the session. */
        }
      },
    },
  });
});

export type Editorial = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  cover_url: string;
  cover_alt: string;
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  service_slug?: string;
  location?: string;
  project_date?: string;
};
export type Photo = {
  id: string;
  image_url: string;
  alt: string;
  caption: string;
};
export const getSettings = cache(async (): Promise<Settings> => {
  if (!publicClient) return defaultSettings;
  const { data, error } = await publicClient
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error("Falha ao consultar configurações.");
  return { ...defaultSettings, ...data };
});
export const getServices = cache(async (): Promise<Service[]> => {
  if (!publicClient) return initialServices;
  const { data, error } = await publicClient
    .from("services")
    .select(
      "slug,title,icon,summary,purpose,audience,benefits,seo_title,seo_description,sort_order",
    )
    .order("sort_order");
  if (error) throw new Error("Falha ao consultar serviços.");
  return data;
});
const visibleFields =
  "id,slug,title,summary,body,cover_url,cover_alt,published_at,seo_title,seo_description";
const editorialFields = (table: "posts" | "projects") =>
  table === "posts"
    ? visibleFields
    : visibleFields + ",service_slug,location,project_date";
export const getEditorial = cache(
  async (table: "posts" | "projects", slug: string) => {
    if (!publicClient) return null;
    const { data, error } = await publicClient
      .from(table)
      .select(editorialFields(table))
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error("Falha ao consultar conteúdo.");
    return data as unknown as Editorial | null;
  },
);
export async function listEditorial(
  table: "posts" | "projects",
  offset = 0,
  size = 9,
  term = "",
) {
  if (!publicClient) return { items: [] as Editorial[], count: 0 };
  let query = publicClient
    .from(table)
    .select(editorialFields(table), { count: "exact" })
    .order("published_at", { ascending: false })
    .order("slug")
    .range(offset, offset + size - 1);
  if (term) {
    const safe = term
      .replace(/[^\p{L}\p{N} -]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (safe)
      query = query.or(
        ["title", "summary", "body"]
          .map((field) => field + ".ilike.%" + safe + "%")
          .join(","),
      );
  }
  const { data, error, count } = await query;
  if (error) throw new Error("Falha ao listar conteúdo.");
  return { items: data as unknown as Editorial[], count: count ?? 0 };
}
export async function getPhotos(projectId?: string): Promise<Photo[]> {
  if (!publicClient) return [];
  const query = publicClient
    .from(projectId ? "project_media" : "gallery_items")
    .select("id,image_url,alt,caption")
    .order("sort_order");
  const { data, error } = await (projectId
    ? query.eq("project_id", projectId)
    : query);
  if (error) throw new Error("Falha ao consultar imagens.");
  return data;
}
export async function getComments(postId: string) {
  if (!publicClient) return [];
  const { data, error } = await publicClient
    .from("comments")
    .select("id,name,message,created_at")
    .eq("post_id", postId)
    .order("created_at");
  if (error) throw new Error("Falha ao consultar comentários.");
  return data;
}
export async function flag(key: string) {
  if (!publicClient) return false;
  const { data, error } = await publicClient
    .from("feature_flags")
    .select("enabled")
    .eq("key", key)
    .maybeSingle();
  if (error) throw new Error("Falha ao consultar recurso.");
  return data?.enabled === true;
}
export function whatsApp(number: string, service?: string) {
  const digits = number.replace(/\D/g, "");
  return digits.length >= 11 && digits.length <= 15
    ? "https://wa.me/" +
        digits +
        "?text=" +
        encodeURIComponent(
          service
            ? "Olá, gostaria de conversar sobre " + service + "."
            : "Olá, gostaria de conversar sobre orientação técnica ambiental.",
        )
    : "";
}
