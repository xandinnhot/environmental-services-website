import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import {
  ContentForm,
  DeleteForm,
  ProjectImageForm,
} from "@/components/admin-content";
import { requireAdmin } from "@/lib/admin-auth";
import { isSection, sections } from "@/lib/admin-model";
type Props = {
  params: Promise<{ section: string; id: string }>;
  searchParams: Promise<{ salvo?: string }>;
};
export const metadata = { title: "Editar conteúdo" };
export default async function EditRecord({ params, searchParams }: Props) {
  const [{ section, id }, { salvo }, { db }] = await Promise.all([
    params,
    searchParams,
    requireAdmin(),
  ]);
  if (!isSection(section) || sections[section].kind === "inbox") notFound();
  const config = sections[section],
    isNew = id === "novo";
  if (!isNew && !z.uuid().safeParse(id).success) notFound();
  let row: Record<string, unknown> = {};
  if (!isNew) {
    const { data, error } = await db
      .from(config.table)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error("Falha ao consultar registro.");
    if (!data) notFound();
    row = data;
  }
  let services: [string, string][] = [];
  let images: Record<string, unknown>[] = [];
  if (section === "portfolio") {
    const [options, gallery] = await Promise.all([
      db.from("services").select("slug,title").order("sort_order"),
      isNew
        ? null
        : db
            .from("project_media")
            .select("*")
            .eq("project_id", id)
            .order("sort_order"),
    ]);
    if (options.error || gallery?.error)
      throw new Error("Falha ao consultar serviços ou imagens.");
    services = options.data.map((s) => [s.slug, s.title]);
    images = gallery?.data || [];
  }
  return (
    <>
      <Link className="text-link" href={"/admin/" + section}>
        Voltar a {config.title.toLowerCase()}
      </Link>
      <h1>
        {isNew ? "Adicionar" : "Editar"} {config.item}
      </h1>
      {salvo && (
        <p role="status" className="notice">
          Conteúdo salvo.
        </p>
      )}
      {!isNew && section === "artigos" && (
        <Link
          className="button button-outline"
          href={"/admin/artigos/" + id + "/previsualizar"}
        >
          Pré-visualizar conteúdo salvo
        </Link>
      )}
      <ContentForm section={section} row={row} services={services} />
      {!isNew && section === "portfolio" && (
        <section className="section">
          <h2>Imagens do projeto</h2>
          <div className="admin-list">
            {images.map((image) => (
              <ProjectImageForm
                key={String(image.id)}
                projectId={id}
                row={image}
              />
            ))}
            <ProjectImageForm projectId={id} />
          </div>
        </section>
      )}
      {!isNew && <DeleteForm section={section} id={id} />}
    </>
  );
}
