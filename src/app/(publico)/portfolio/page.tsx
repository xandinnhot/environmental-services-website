import Link from "next/link";
import { Cta, EditorCard, Empty, Intro } from "@/components/shell";
import { listEditorial } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Portfólio",
  "Projetos publicados de engenharia florestal e consultoria ambiental.",
  "/portfolio",
);
export default async function Portfolio({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  const { p } = await searchParams;
  const page =
    typeof p === "string" && /^\d{1,4}$/.test(p) ? Math.max(1, Number(p)) : 1;
  const { items, count } = await listEditorial("projects", (page - 1) * 9);
  return (
    <>
      <Intro
        section="Portfólio"
        title="Projetos"
        description="Conheça os projetos publicados de engenharia e consultoria ambiental."
      />
      <section className="section wrap" aria-label="Projetos">
        {items.length ? (
          <div className="editorial-grid">
            {items.map((item) => (
              <EditorCard
                heading="h2"
                key={item.id}
                item={item}
                base="/portfolio"
              />
            ))}
          </div>
        ) : (
          <Empty>Ainda não há projetos publicados.</Empty>
        )}
        {(page > 1 || count > page * 9) && (
          <nav className="pagination" aria-label="Paginação">
            {page > 1 && (
              <Link
                className="button button-outline"
                href={
                  "/portfolio?p=" +
                  Math.min(page - 1, Math.max(1, Math.ceil(count / 9)))
                }
              >
                Anterior
              </Link>
            )}
            {count > page * 9 && (
              <Link
                className="button button-outline"
                href={"/portfolio?p=" + (page + 1)}
              >
                Próxima
              </Link>
            )}
          </nav>
        )}
      </section>
      <Cta />
    </>
  );
}
