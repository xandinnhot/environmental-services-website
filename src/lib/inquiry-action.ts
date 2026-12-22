"use server";
import { createHash, randomBytes } from "node:crypto";
import { takeSlot } from "./rate";
import { revalidatePath } from "next/cache";
import { flag, getServices, serverWriter } from "./db";
import { inquirySchema, type InquiryResult } from "./inquiry";
import { notify } from "./mail";
import { absolute } from "./seo";

const unavailable = {
  message:
    "O formulário está temporariamente indisponível. Tente novamente mais tarde.",
};
export async function submitInquiry(
  _: InquiryResult,
  form: FormData,
): Promise<InquiryResult> {
  if (form.get("website"))
    return { message: "Não foi possível processar este formulário." };
  const input = inquirySchema.safeParse(Object.fromEntries(form));
  if (!input.success)
    return {
      message:
        input.error.issues[0]?.message || "Confira os campos preenchidos.",
    };
  const db = serverWriter();
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!db || !secret) return unavailable;
  const rate = await takeSlot(input.data.kind);
  if (rate === null) return unavailable;
  if (!rate)
    return {
      message:
        "Muitas tentativas recentes. Aguarde alguns minutos e tente novamente.",
    };
  const data = input.data;
  const consent_at = new Date().toISOString();
  if (data.kind === "quote") {
    if (!(await getServices()).some((s) => s.slug === data.service_slug))
      return { message: "Selecione um serviço disponível." };
    const {
      name,
      email,
      phone,
      company,
      city,
      state,
      service_slug,
      description,
    } = data;
    const { error } = await db.from("quote_requests").insert({
      name,
      email,
      phone,
      company,
      city,
      state,
      service_slug,
      description,
      consent_at,
    });
    if (error) return unavailable;
    await notify(
      "Nova solicitação de orçamento",
      "Há uma nova solicitação no painel administrativo.",
    );
    return {
      ok: true,
      message: "Sua solicitação de orçamento foi registrada.",
    };
  }
  if (data.kind === "contact") {
    const { name, email, subject, message } = data;
    const { error } = await db
      .from("contact_messages")
      .insert({ name, email, subject, message, consent_at });
    if (error) return unavailable;
    await notify(
      "Nova mensagem no site",
      "Há uma nova mensagem no painel administrativo.",
    );
    return { ok: true, message: "Sua mensagem foi registrada." };
  }
  if (data.kind === "comment") {
    if (!(await flag("comments"))) return unavailable;
    const { post_id, name, message } = data;
    const { data: post } = await db
      .from("posts")
      .select("id")
      .eq("id", post_id)
      .eq("status", "published")
      .lte("published_at", consent_at)
      .maybeSingle();
    if (!post) return { message: "Artigo indisponível." };
    const { error } = await db
      .from("comments")
      .insert({ post_id, name, message, consent_at });
    if (error) return unavailable;
    return { ok: true, message: "Comentário registrado para moderação." };
  }
  if (!(await flag("newsletter"))) return unavailable;
  const token = randomBytes(32).toString("hex");
  const cancel_token_hash = createHash("sha256").update(token).digest("hex");
  const { error } = await db
    .from("newsletter_subscribers")
    .insert({ email: data.email, consent_at, cancel_token_hash });
  if (error?.code === "23505")
    return {
      ok: true,
      message:
        "O pedido de inscrição foi recebido. Se já estiver inscrito, use o link fornecido na inscrição anterior.",
    };
  if (error) return unavailable;
  const unsubscribe = "/newsletter/cancelar?token=" + token;
  await notify(
    "Inscrição na newsletter de Raquel Graffin",
    "Para cancelar sua inscrição, acesse " + absolute(unsubscribe),
    data.email,
  );
  return {
    ok: true,
    message: "Inscrição registrada. Guarde o link caso queira cancelar.",
    unsubscribe,
  };
}
export async function unsubscribeNewsletter(
  _: InquiryResult,
  form: FormData,
): Promise<InquiryResult> {
  const token = form.get("token"),
    db = serverWriter();
  if (!db || typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token))
    return { message: "Link de cancelamento inválido." };
  const { error } = await db
    .from("newsletter_subscribers")
    .delete()
    .eq("cancel_token_hash", createHash("sha256").update(token).digest("hex"));
  if (error) return unavailable;
  revalidatePath("/admin/newsletter");
  return {
    ok: true,
    message: "O endereço associado ao link foi removido da lista.",
  };
}
