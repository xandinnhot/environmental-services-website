import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { RichContent } from "@/components/rich-content";
import { requireAdmin } from "@/lib/admin-auth";
import { renderRichText, readMinutes } from "@/lib/safety";
export const metadata = { title: "Pré-visualizar artigo" };
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { db } = await requireAdmin();
  const { data, error } = await db
    .from("posts")
    .select("title,summary,body,cover_url,cover_alt,status")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Falha ao consultar artigo.");
  if (!data) notFound();
  return (
    <>
      <p className="notice">
        Pré-visualização privada ·{" "}
        {data.status === "draft" ? "Rascunho" : "Publicado"}
      </p>
      <Link className="text-link" href={"/admin/artigos/" + id}>
        Voltar à edição
      </Link>
      <article className="section">
        <h1>{data.title}</h1>
        <p>{data.summary}</p>
        <p className="meta-line">{readMinutes(data.body)} min de leitura</p>
        {data.cover_url && (
          <Image
            src={data.cover_url}
            alt={data.cover_alt}
            width={1100}
            height={650}
            className="article-cover"
            unoptimized
          />
        )}
        <RichContent html={renderRichText(data.body)} />
      </article>
    </>
  );
}
