import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
export const metadata = { title: "Visão geral" };
export default async function Dashboard() {
  const { db } = await requireAdmin();
  const [
    published,
    draft,
    quotes,
    messages,
    comments,
    projects,
    newsletter,
    enabled,
  ] = await Promise.all([
    db
      .from("posts")
      .select("id", { head: true, count: "exact" })
      .eq("status", "published"),
    db
      .from("posts")
      .select("id", { head: true, count: "exact" })
      .eq("status", "draft"),
    db.from("quote_requests").select("id", { head: true, count: "exact" }),
    db.from("contact_messages").select("id", { head: true, count: "exact" }),
    db
      .from("comments")
      .select("id", { head: true, count: "exact" })
      .eq("status", "pending"),
    db.from("projects").select("id", { head: true, count: "exact" }),
    db
      .from("newsletter_subscribers")
      .select("id", { head: true, count: "exact" }),
    db
      .from("feature_flags")
      .select("enabled")
      .eq("key", "newsletter")
      .maybeSingle(),
  ]);
  const metrics = [
    ["Artigos publicados", published, "artigos"],
    ["Artigos em rascunho", draft, "artigos"],
    ["Orçamentos", quotes, "orcamentos"],
    ["Mensagens", messages, "mensagens"],
    ["Comentários pendentes", comments, "comentarios"],
    ["Projetos", projects, "portfolio"],
    ...(enabled.data?.enabled
      ? [["Inscrições na newsletter", newsletter, "newsletter"] as const]
      : []),
  ] as const;
  return (
    <>
      <h1>Visão geral</h1>
      <div className="metrics">
        {metrics.map(([label, result, path]) => (
          <div key={label}>
            <strong>{result.error ? "—" : (result.count ?? 0)}</strong>
            <Link href={"/admin/" + path}>{label}</Link>
          </div>
        ))}
      </div>
    </>
  );
}
