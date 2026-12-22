import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/components/shell";
import { DeleteForm } from "@/components/admin-content";
import { ActionForm, Options } from "@/components/admin-fields";
import { updateStatus } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { isSection, sections, type Section } from "@/lib/admin-model";
import { workflowLabels } from "@/lib/inquiry";

type Props = {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ p?: string; removido?: string }>;
};
const statusName: Record<string, string> = {
  ...workflowLabels,
  draft: "Rascunho",
  published: "Publicado",
  pending: "Pendente",
  approved: "Aprovado",
  rejected: "Rejeitado",
};
function field(row: Record<string, unknown>, key: string) {
  return typeof row[key] === "string" ? String(row[key]) : "";
}
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return {
    title: isSection(section) ? sections[section].title : "Administração",
  };
}
export default async function Records({ params, searchParams }: Props) {
  const [{ section }, { p, removido }, { db }] = await Promise.all([
    params,
    searchParams,
    requireAdmin(),
  ]);
  if (!isSection(section)) notFound();
  const config = sections[section],
    inbox = config.kind === "inbox",
    page =
      typeof p === "string" && /^\d{1,4}$/.test(p) ? Math.max(1, Number(p)) : 1,
    size = 20;
  const columns =
    inbox && section === "newsletter" ? "id,email,created_at,consent_at" : "*";
  const { data, error, count } = await db
    .from(config.table)
    .select(columns, { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id")
    .range((page - 1) * size, page * size - 1);
  if (error) throw new Error("Falha ao consultar registros.");
  const items = data as unknown as Record<string, unknown>[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / size));
  return (
    <>
      <h1>{config.title}</h1>
      {removido && (
        <p role="status" className="notice">
          Registro excluído.
        </p>
      )}
      {!inbox && (
        <Link
          className="button button-dark"
          href={"/admin/" + section + "/novo"}
        >
          Adicionar {config.item}
        </Link>
      )}
      {section === "newsletter" && (
        <p>
          Inscrições com consentimento. A ativação do formulário fica em
          Configurações.
        </p>
      )}
      <div className="admin-list">
        {items.length ? (
          items.map((row) =>
            inbox ? (
              <InboxItem row={row} section={section} key={field(row, "id")} />
            ) : (
              <div className="admin-item" key={field(row, "id")}>
                <h2>
                  <Link href={"/admin/" + section + "/" + field(row, "id")}>
                    {field(row, "title") || field(row, "alt")}
                  </Link>
                </h2>
                <p>{statusName[field(row, "status")]}</p>
                <div className="admin-buttons">
                  <Link
                    className="button button-outline"
                    href={"/admin/" + section + "/" + field(row, "id")}
                  >
                    Editar
                  </Link>
                  {section === "artigos" && (
                    <Link
                      className="button button-outline"
                      href={
                        "/admin/artigos/" + field(row, "id") + "/previsualizar"
                      }
                    >
                      Pré-visualizar
                    </Link>
                  )}
                </div>
              </div>
            ),
          )
        ) : (
          <p className="notice">Nenhum registro nesta página.</p>
        )}
      </div>
      {(page > 1 || pages > 1) && (
        <nav className="pagination" aria-label="Páginas da listagem">
          {page > 1 && (
            <Link
              className="button button-outline"
              href={"?p=" + Math.min(page - 1, pages)}
            >
              Anterior
            </Link>
          )}
          <span>
            Página {page} de {pages}
          </span>
          {page < pages && (
            <Link className="button button-outline" href={"?p=" + (page + 1)}>
              Próxima
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
function InboxItem({
  row,
  section,
}: {
  row: Record<string, unknown>;
  section: Section;
}) {
  const id = field(row, "id"),
    status = field(row, "status"),
    date = field(row, "created_at"),
    email = field(row, "email");
  const recipient = field(row, "name"),
    subject = field(row, "subject"),
    text = field(row, "message") || field(row, "description");
  const details = [
    ["Nome", recipient],
    ["E-mail", email],
    ["Telefone", field(row, "phone")],
    ["Empresa", field(row, "company")],
    [
      "Localização",
      [field(row, "city"), field(row, "state")].filter(Boolean).join(" – "),
    ],
    ["Serviço", field(row, "service_slug")],
    ["Artigo", field(row, "post_id")],
    [
      "Consentimento",
      field(row, "consent_at") ? formatDate(field(row, "consent_at")) : "",
    ],
  ];
  return (
    <div className="admin-item">
      <h2>{subject || recipient || email}</h2>
      <p>
        {[date && formatDate(date), statusName[status]]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <dl>
        {details
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt className="inline font-bold">{label} </dt>
              <dd className="inline">{value}</dd>
            </div>
          ))}
      </dl>
      {text && <p>{text}</p>}
      {status && (
        <ActionForm action={updateStatus} label="Atualizar situação" compact>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="section" value={section} />
          <Options
            name="status"
            label="Situação"
            selected={status}
            options={
              section === "comentarios"
                ? [
                    ["pending", "Pendente"],
                    ["approved", "Aprovado"],
                    ["rejected", "Rejeitado"],
                  ]
                : Object.entries(workflowLabels)
            }
          />
        </ActionForm>
      )}
      <DeleteForm section={section} id={id} />
    </div>
  );
}
