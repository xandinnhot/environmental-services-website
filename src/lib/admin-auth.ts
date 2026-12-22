import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { sessionClient } from "./db";

export const getAdmin = cache(async () => {
  const db = await sessionClient();
  if (!db) return null;
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) return null;
  const { data: role } = await db
    .from("roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  return role?.role === "admin" ? { db, user } : null;
});
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
