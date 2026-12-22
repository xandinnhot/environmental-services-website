"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "./db";
import { getAdmin } from "./admin-auth";
import { takeSlot } from "./rate";
import { absolute } from "./seo";

type Result = { message: string; ok?: boolean };
const emailSchema = z.string().trim().email().max(254);
export async function logIn(_: Result, form: FormData): Promise<Result> {
  const email = emailSchema.safeParse(form.get("email")),
    password = z.string().min(1).max(256).safeParse(form.get("password"));
  const db = await sessionClient();
  if (!db) return { message: "A autenticação ainda não está configurada." };
  if (!email.success || !password.success)
    return { message: "Informe seu e-mail e senha." };
  if ((await takeSlot("login")) !== true)
    return {
      message:
        "Acesso temporariamente indisponível. Tente novamente em alguns minutos.",
    };
  const { data, error } = await db.auth.signInWithPassword({
    email: email.data,
    password: password.data,
  });
  if (!error && data.user) {
    const { data: role } = await db
      .from("roles")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (role?.role === "admin") redirect("/admin");
    await db.auth.signOut({ scope: "local" });
  }
  return { message: "Revise suas credenciais e permissões." };
}
export async function recover(_: Result, form: FormData): Promise<Result> {
  const email = emailSchema.safeParse(form.get("email")),
    db = await sessionClient();
  if (!db)
    return { message: "A recuperação de senha ainda não está configurada." };
  if (!email.success) return { message: "Informe um e-mail válido." };
  if ((await takeSlot("recovery")) !== true)
    return {
      message:
        "A recuperação está temporariamente indisponível. Tente mais tarde.",
    };
  const { error } = await db.auth.resetPasswordForEmail(email.data, {
    redirectTo: absolute("/admin/auth"),
  });
  if (error)
    return {
      message:
        "Não foi possível iniciar a recuperação. Tente novamente mais tarde.",
    };
  return {
    ok: true,
    message:
      "Se o endereço estiver cadastrado, você receberá as instruções de recuperação.",
  };
}
export async function changePassword(
  _: Result,
  form: FormData,
): Promise<Result> {
  const admin = await getAdmin(),
    password = z.string().min(12).max(128).safeParse(form.get("password"));
  if (!admin)
    return {
      message: "Abra um link de recuperação válido ou entre novamente.",
    };
  if (!password.success || password.data !== form.get("confirm"))
    return { message: "Use pelo menos 12 caracteres e confirme a senha." };
  const { error } = await admin.db.auth.updateUser({ password: password.data });
  if (error) return { message: "Não foi possível alterar a senha." };
  await admin.db.auth.signOut({ scope: "global" });
  redirect("/admin/login?atualizada=1");
}
export async function logOut() {
  const db = await sessionClient();
  await db?.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
