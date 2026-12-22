import Image from "next/image";
import Link from "next/link";
import { RichContent } from "@/components/rich-content";
import { notFound } from "next/navigation";
import { Breadcrumb, Cta, formatDate, SectionLabel } from "@/components/shell";
import { Gallery } from "@/components/gallery";
import { getEditorial, getPhotos, getServices } from "@/lib/db";
import { renderRichText } from "@/lib/safety";
import { pageMeta } from "@/lib/seo";
type Props = { params: Promise<{ slug: string }> };
async function bySlug(slug: string) {
  const item = await getEditorial("projects", slug);
  if (!item) notFound();
  return item;
}
export async function generateMetadata({ params }: Props) {
  const p = await bySlug((await params).slug);
  return pageMeta(
    p.seo_title || p.title,
    p.seo_description || p.summary,
    "/portfolio/" + p.slug,
    p.cover_url,
  );
}
export default async function Project({ params }: Props) {
  const p = await bySlug((await params).slug);
  const [photos, services] = await Promise.all([
    getPhotos(p.id),
    getServices(),
  ]);
  const service = services.find((s) => s.slug === p.service_slug);
  return (
    <>
      <section className="intro">
        <div className="wrap">
          <Breadcrumb
            items={[
              ["Portfólio", "/portfolio"],
              [p.title, ""],
            ]}
          />
          <SectionLabel>Projeto</SectionLabel>
          <h1>{p.title}</h1>
          <p>{p.summary}</p>
        </div>
      </section>
      <article className="section wrap">
        <div className="article-meta">
          {service && (
            <Link href={"/servicos/" + service.slug}>{service.title}</Link>
          )}
          {p.location && <span>{p.location}</span>}
          {p.project_date && (
            <time dateTime={p.project_date}>{formatDate(p.project_date)}</time>
          )}
        </div>
        {p.cover_url && (
          <Image
            className="article-cover"
            src={p.cover_url}
            alt={p.cover_alt}
            width={1200}
            height={620}
            unoptimized
          />
        )}
        <RichContent html={renderRichText(p.body)} />
        {photos.length > 0 && (
          <section className="section">
            <h2>Imagens do projeto</h2>
            <Gallery photos={photos} />
          </section>
        )}
      </article>
      <Cta />
    </>
  );
}
