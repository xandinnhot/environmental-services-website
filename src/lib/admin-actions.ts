"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { requireAdmin } from "./admin-auth";
import {
  commentStatuses,
  contentSchemas,
  isSection,
  optionalFlags,
  projectImageSchema,
  sections,
  settingsSchema,
  statuses,
} from "./admin-model";
import { cleanRichText, readMinutes, renderRichText } from "./safety";

type Result = { message: string; ok?: boolean };
const fail = {
  message:
    "Não foi possível salvar a alteração. Revise os dados e tente novamente.",
};
const invalid = { message: "Solicitação inválida." };

export async function saveContent(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const input = Object.fromEntries(form);
  const section = input.section;
  if (
    section !== "artigos" &&
    section !== "portfolio" &&
    section !== "servicos" &&
    section !== "galeria"
  )
    return invalid;
  const parsed = contentSchemas[section].safeParse(input);
  if (!parsed.success)
    return { message: parsed.error.issues[0]?.message || "Confira os campos." };
  const id = z.uuid().safeParse(input.id);
  if (input.id && !id.success) return invalid;
  const table = sections[section].table;
  const data = parsed.data;
  let record: Record<string, unknown> = data;
  if ("body" in data) {
    const body = cleanRichText(data.body);
    if (
      data.status === "published" &&
      !body.replace(/<[^>]*>/g, "").trim() &&
      !/<(?:img|iframe)\b/.test(body)
    )
      return { message: "Inclua conteúdo antes de publicar." };
    let previous: string | null = null;
    if (id.success) {
      const { data: existing, error } = await db
        .from(table)
        .select("published_at,status")
        .eq("id", id.data)
        .single();
      if (error) return fail;
      if (existing.status === "published") previous = existing.published_at;
    }
    record = {
      ...data,
      body,
      published_at:
        data.status === "published"
          ? previous || new Date().toISOString()
          : null,
    };
  }
  const query = id.success
    ? db.from(table).update(record).eq("id", id.data)
    : db.from(table).insert(record);
  const { data: saved, error } = await query.select("id").single();
  if (error)
    return error.code === "23505"
      ? { message: "Este endereço (slug) já está em uso." }
      : fail;
  revalidatePath("/", "layout");
  if (!id.success) redirect("/admin/" + section + "/" + saved.id + "?salvo=1");
  return { ok: true, message: "Alterações salvas." };
}
export async function deleteContent(
  _: Result,
  form: FormData,
): Promise<Result> {
  const { db } = await requireAdmin();
  const section = form.get("section"),
    id = z.uuid().safeParse(form.get("id"));
  if (
    typeof section !== "string" ||
    !isSection(section) ||
    !id.success ||
    form.get("confirm") !== "on"
  )
    return invalid;
  const { error } = await db
    .from(sections[section].table)
    .delete()
    .eq("id", id.data)
    .select("id")
    .single();
  if (error) return fail;
  revalidatePath("/", "layout");
  if (sections[section].kind !== "inbox")
    redirect("/admin/" + section + "?removido=1");
  return { ok: true, message: "Registro excluído." };
}
export async function updateStatus(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const section = form.get("section"),
    id = z.uuid().safeParse(form.get("id"));
  if (
    !id.success ||
    (section !== "comentarios" &&
      section !== "orcamentos" &&
      section !== "mensagens")
  )
    return invalid;
  const status = (
    section === "comentarios" ? commentStatuses : statuses
  ).safeParse(form.get("status"));
  if (!status.success) return invalid;
  const { error } = await db
    .from(sections[section].table)
    .update({ status: status.data })
    .eq("id", id.data)
    .select("id")
    .single();
  if (error) return fail;
  revalidatePath("/", "layout");
  return { ok: true, message: "Situação atualizada." };
}
export async function saveSettings(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { message: parsed.error.issues[0]?.message || "Confira os campos." };
  const { error } = await db
    .from("site_settings")
    .update(parsed.data)
    .eq("id", 1)
    .select("id")
    .single();
  if (error) return fail;
  revalidatePath("/", "layout");
  return { ok: true, message: "Configurações atualizadas." };
}
export async function saveFlags(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const flags = optionalFlags.map((key) => ({
    key,
    enabled: form.get(key) === "on",
  }));
  const { error } = await db.from("feature_flags").upsert(flags);
  if (error) return fail;
  revalidatePath("/", "layout");
  return { ok: true, message: "Funcionalidades atualizadas." };
}
export async function saveProfile(_: Result, form: FormData): Promise<Result> {
  const { db, user } = await requireAdmin();
  const name = z
    .string()
    .trim()
    .min(2)
    .max(120)
    .safeParse(form.get("display_name"));
  if (!name.success)
    return { message: "Informe um nome entre 2 e 120 caracteres." };
  const { error } = await db
    .from("profiles")
    .upsert({ id: user.id, display_name: name.data });
  return error ? fail : { ok: true, message: "Perfil atualizado." };
}
export async function saveProjectImage(
  _: Result,
  form: FormData,
): Promise<Result> {
  const { db } = await requireAdmin();
  const input = projectImageSchema.safeParse(Object.fromEntries(form));
  if (!input.success)
    return { message: input.error.issues[0]?.message || "Confira os campos." };
  const id = z.uuid().safeParse(form.get("id"));
  const query = id.success
    ? db.from("project_media").update(input.data).eq("id", id.data)
    : db.from("project_media").insert(input.data);
  const { error } = await query.select("id").single();
  if (error) return fail;
  revalidatePath("/", "layout");
  return { ok: true, message: "Imagem salva." };
}
export async function deleteProjectImage(
  _: Result,
  form: FormData,
): Promise<Result> {
  const { db } = await requireAdmin();
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success || form.get("confirm") !== "on") return invalid;
  const { error } = await db
    .from("project_media")
    .delete()
    .eq("id", id.data)
    .select("id")
    .single();
  if (error) return fail;
  revalidatePath("/", "layout");
  return { ok: true, message: "Imagem removida do projeto." };
}
export async function uploadImage(
  form: FormData,
): Promise<Result & { url?: string }> {
  const { db } = await requireAdmin();
  const file = form.get("image");
  if (
    !(file instanceof File) ||
    file.size < 1 ||
    file.size > 5_000_000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    return { message: "Selecione um JPEG, PNG ou WebP de até 5 MB." };
  let bytes: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 28_000_000,
      failOn: "error",
    });
    const { format } = await image.metadata();
    if (!format || "image/" + format !== file.type)
      return { message: "O arquivo não corresponde ao tipo informado." };
    bytes = await image
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return { message: "A imagem não pôde ser processada." };
  }
  if (bytes.length > 5_000_000)
    return { message: "A imagem otimizada excede o tamanho permitido." };
  const id = randomUUID(),
    path = id + ".webp";
  const bucket = db.storage.from("editorial");
  const uploaded = await bucket.upload(path, bytes, {
    contentType: "image/webp",
    cacheControl: "0",
    upsert: false,
  });
  if (uploaded.error) return fail;
  const { error } = await db.from("media_assets").insert({
    id,
    storage_path: path,
    mime_type: "image/webp",
    size_bytes: bytes.length,
  });
  if (error) {
    await bucket.remove([path]);
    return fail;
  }
  return {
    ok: true,
    message: "Imagem enviada. Salve o formulário para vinculá-la ao conteúdo.",
    url: "/media/" + id,
  };
}
export async function previewPost(_: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return invalid;
  redirect("/admin/artigos/" + id.data + "/previsualizar");
}
export async function inspectDraft(body: string) {
  await requireAdmin();
  const html = renderRichText(body.slice(0, 60000));
  return { html, minutes: readMinutes(html) };
}
