import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Breadcrumb,
  JsonLd,
  SectionLabel,
} from "@/components/shell";
import { getServices, getSettings, whatsApp } from "@/lib/db";
import { absolute, pageMeta } from "@/lib/seo";
type Props = { params: Promise<{ slug: string }> };
async function bySlug(slug: string) {
  const service = (await getServices()).find((item) => item.slug === slug);
  if (!service) notFound();
  return service;
}
export async function generateMetadata({ params }: Props) {
  const s = await bySlug((await params).slug);
  return pageMeta(
    s.seo_title || s.title,
    s.seo_description || s.summary,
    "/servicos/" + s.slug,
  );
}
export default async function Detail({ params }: Props) {
  const [s, settings] = await Promise.all([
    params.then(({ slug }) => bySlug(slug)),
    getSettings(),
  ]);
  const wa = whatsApp(settings.whatsapp, s.title);
  return (
    <>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.summary,
          url: absolute("/servicos/" + s.slug),
          provider: {
            "@type": "ProfessionalService",
            name: settings.brand,
            url: absolute("/"),
          },
        }}
      />
      <section className="intro">
        <div className="wrap">
          <Breadcrumb
            items={[
              ["Serviços", "/servicos"],
              [s.title, ""],
            ]}
          />
          <SectionLabel>Áreas de atuação</SectionLabel>
          <h1>{s.title}</h1>
          <p>{s.summary}</p>
        </div>
      </section>
      <section className="section wrap">
        <div className="copy">
          <h2>Finalidade</h2>
          <p>{s.purpose}</p>
          <h2>Para quem é indicado</h2>
          <p>{s.audience}</p>
          <h2>Benefícios</h2>
          <ul>
            {s.benefits.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
          <div className="hero-actions">
            <Link
              className="button button-dark"
              href={"/solicitar-orcamento?servico=" + s.slug}
            >
              Solicitar orçamento <ArrowUpRight size={16} />
            </Link>
            {wa && (
              <a href={wa} className="button button-outline">
                Conversar no WhatsApp <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
