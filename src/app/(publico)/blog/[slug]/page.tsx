import Image from "next/image";
import { RichContent } from "@/components/rich-content";
import { notFound } from "next/navigation";
import {
  Breadcrumb,
  EditorCard,
  Empty,
  formatDate,
  JsonLd,
  SectionLabel,
} from "@/components/shell";
import { InquiryForm } from "@/components/inquiry-form";
import {
  flag,
  getEditorial,
  getComments,
  getSettings,
  listEditorial,
} from "@/lib/db";
import { renderRichText, readMinutes } from "@/lib/safety";
import { absolute, pageMeta } from "@/lib/seo";
type Props = { params: Promise<{ slug: string }> };
async function bySlug(slug: string) {
  const item = await getEditorial("posts", slug);
  if (!item) notFound();
  return item;
}
export async function generateMetadata({ params }: Props) {
  const p = await bySlug((await params).slug);
  const meta = pageMeta(
    p.seo_title || p.title,
    p.seo_description || p.summary,
    "/blog/" + p.slug,
    p.cover_url,
  );
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article" as const,
      publishedTime: p.published_at || undefined,
    },
  };
}
export default async function Article({ params }: Props) {
  const p = await bySlug((await params).slug);
  const [related, commentsEnabled, settings] = await Promise.all([
    listEditorial("posts", 0, 4),
    flag("comments"),
    getSettings(),
  ]);
  const relatedItems = related.items
    .filter((item) => item.id !== p.id)
    .slice(0, 3);
  const comments = commentsEnabled ? await getComments(p.id) : [];
  const url = absolute("/blog/" + p.slug);
  return (
    <>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title,
          description: p.summary,
          datePublished: p.published_at,
          author: { "@type": "Person", name: settings.name },
          ...(p.cover_url ? { image: absolute(p.cover_url) } : {}),
          mainEntityOfPage: url,
        }}
      />
      <section className="intro">
        <div className="wrap">
          <Breadcrumb
            items={[
              ["Blog", "/blog"],
              [p.title, ""],
            ]}
          />
          <SectionLabel>Artigo</SectionLabel>
          <h1>{p.title}</h1>
          <p>{p.summary}</p>
        </div>
      </section>
      <article className="section wrap">
        <div className="article-meta">
          {p.published_at && (
            <time dateTime={p.published_at}>{formatDate(p.published_at)}</time>
          )}
          <span>{readMinutes(p.body)} min de leitura</span>
          <a
            href={
              "https://wa.me/?text=" + encodeURIComponent(p.title + " " + url)
            }
          >
            Compartilhar
          </a>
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
        {relatedItems.length > 0 && (
          <section className="section">
            <h2>Outros artigos</h2>
            <div className="editorial-grid">
              {relatedItems.map((item) => (
                <EditorCard key={item.id} item={item} base="/blog" />
              ))}
            </div>
          </section>
        )}
        {commentsEnabled && (
          <section className="section copy">
            <h2>Comentários</h2>
            {comments.length ? (
              comments.map((comment) => (
                <div key={comment.id} className="comment">
                  <strong>{comment.name}</strong>
                  <p>{comment.message}</p>
                </div>
              ))
            ) : (
              <Empty>Ainda não há comentários publicados.</Empty>
            )}
            <h2>Deixe um comentário</h2>
            <InquiryForm kind="comment" postId={p.id} enabled />
          </section>
        )}
      </article>
    </>
  );
}
