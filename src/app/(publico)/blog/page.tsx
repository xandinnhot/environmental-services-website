import Link from "next/link";
import { EditorCard, Empty, Intro } from "@/components/shell";
import { InquiryForm } from "@/components/inquiry-form";
import { flag, listEditorial } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Blog",
  "Artigos sobre engenharia florestal e consultoria ambiental.",
  "/blog",
);
export default async function Blog({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; p?: string }>;
}) {
  const { q, p } = await searchParams;
  const term = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const page =
    typeof p === "string" && /^\d{1,4}$/.test(p) ? Math.max(1, Number(p)) : 1;
  const [{ items, count }, newsletter] = await Promise.all([
    listEditorial("posts", (page - 1) * 9, 9, term),
    flag("newsletter"),
  ]);
  const pages = Math.max(1, Math.ceil(count / 9));
  const query = (n: number) =>
    "/blog?" +
    new URLSearchParams({ ...(term ? { q: term } : {}), p: String(n) });
  return (
    <>
      <Intro
        section="Blog"
        title="Artigos e publicações"
        description="Conteúdos sobre engenharia florestal e consultoria ambiental."
      />
      <section className="section wrap" aria-label="Artigos">
        <form className="search" action="/blog">
          <label className="field">
            Buscar artigos
            <input
              name="q"
              type="search"
              defaultValue={term}
              maxLength={80}
              placeholder="Palavra-chave"
            />
          </label>
          <button className="button button-dark">Buscar</button>
        </form>
        {items.length ? (
          <div className="editorial-grid">
            {items.map((item) => (
              <EditorCard heading="h2" key={item.id} item={item} base="/blog" />
            ))}
          </div>
        ) : (
          <Empty>
            {term
              ? "Nenhum artigo corresponde à sua busca."
              : page > 1
                ? "Não há artigos nesta página."
                : "Ainda não há artigos publicados."}
          </Empty>
        )}
        {(page > 1 || pages > 1) && (
          <nav className="pagination" aria-label="Paginação">
            {page > 1 && (
              <Link
                className="button button-outline"
                href={query(Math.min(page - 1, pages))}
              >
                Anterior
              </Link>
            )}
            <span>
              Página {page} de {pages}
            </span>
            {page < pages && (
              <Link className="button button-outline" href={query(page + 1)}>
                Próxima
              </Link>
            )}
          </nav>
        )}
        {newsletter && (
          <section className="section copy">
            <h2>Receba novos conteúdos por e-mail</h2>
            <InquiryForm kind="newsletter" enabled />
          </section>
        )}
      </section>
    </>
  );
}
