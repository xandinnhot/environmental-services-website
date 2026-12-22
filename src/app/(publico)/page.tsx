import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  audienceIcons,
  Cta,
  EditorCard,
  JsonLd,
  SectionLabel,
  ServiceCard,
} from "@/components/shell";
import { audiences } from "@/lib/content";
import { getServices, getSettings, listEditorial } from "@/lib/db";
import { absolute, pageMeta } from "@/lib/seo";
export const metadata = {
  ...pageMeta(
    "Engenharia e Consultoria Ambiental",
    "Soluções técnicas em engenharia florestal e consultoria ambiental para propriedades rurais, empresas, empreendimentos e instituições públicas.",
    "/",
  ),
  title: { absolute: "Raquel Graffin | Engenharia e Consultoria Ambiental" },
};
export default async function Home() {
  const [settings, services, posts, projects] = await Promise.all([
    getSettings(),
    getServices(),
    listEditorial("posts", 0, 3),
    listEditorial("projects", 0, 3),
  ]);
  const knownHeadline =
    settings.headline ===
    "Engenharia ambiental com responsabilidade, conhecimento e propósito.";
  return (
    <>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: settings.brand,
          description: settings.introduction,
          url: absolute("/"),
        }}
      />
      <section className="hero">
        <div className="hero-copy">
          <SectionLabel>Engenharia florestal & consultoria</SectionLabel>
          <h1>
            {knownHeadline ? (
              <>
                Engenharia ambiental com responsabilidade, conhecimento e{" "}
                <em>propósito.</em>
              </>
            ) : (
              settings.headline
            )}
          </h1>
          <p>{settings.introduction}</p>
          <div className="hero-actions">
            <Link
              prefetch={false}
              className="button button-dark"
              href="/servicos"
            >
              Conheça nossos serviços <ArrowUpRight size={16} />
            </Link>
            <Link
              prefetch={false}
              className="button button-outline"
              href="/solicitar-orcamento"
            >
              Solicite um orçamento <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <Image
            src="/images/territorio.webp"
            alt="Vista aérea de um rio entre matas e montanhas sob a névoa"
            fill
            sizes="(max-width: 800px) 100vw, 50vw"
            preload
          />
          <div className="photo-caption">
            <span aria-hidden />
            <span>Território, paisagem e planejamento</span>
          </div>
        </div>
      </section>
      <div className="hero-strip">
        <div className="wrap strip-inner">
          <a href="#servicos">
            <ArrowDown size={15} /> Explore nossa atuação
          </a>
          <span>Eng. Florestal Me. {settings.name}</span>
        </div>
      </div>
      <section className="wrap section" id="servicos">
        <div className="section-head">
          <div>
            <SectionLabel>Áreas de atuação</SectionLabel>
            <h2>Soluções ambientais</h2>
          </div>
          <Link prefetch={false} className="text-link" href="/servicos">
            Ver todos os serviços <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="service-grid">
          {services.slice(0, 6).map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
      </section>
      <section className="about-home">
        <div className="wrap two-col">
          <div className="map-panel">
            {settings.portrait ? (
              <Image
                src={settings.portrait}
                alt={settings.name}
                width={600}
                height={500}
                unoptimized
              />
            ) : (
              <Image src="/rg.svg" width={100} height={100} alt="" />
            )}
          </div>
          <div>
            <SectionLabel>Sobre a profissional</SectionLabel>
            <h2>{settings.name}</h2>
            <p>{settings.about}</p>
            <Link prefetch={false} className="text-link" href="/sobre">
              Conheça a Raquel <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section wrap">
        <SectionLabel>Público atendido</SectionLabel>
        <h2>Para quem trabalhamos</h2>
        <div className="audiences">
          {audiences.map(([title, description], index) => {
            const Icon = audienceIcons[index];
            return (
              <div key={title}>
                <Icon size={23} strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            );
          })}
        </div>
      </section>
      {projects.items.length > 0 && (
        <section className="section wrap">
          <SectionLabel>Portfólio</SectionLabel>
          <h2>Projetos</h2>
          <div className="editorial-grid">
            {projects.items.map((item) => (
              <EditorCard item={item} key={item.id} base="/portfolio" />
            ))}
          </div>
        </section>
      )}
      {posts.items.length > 0 && (
        <section className="section wrap">
          <SectionLabel>Blog</SectionLabel>
          <h2>Artigos recentes</h2>
          <div className="editorial-grid">
            {posts.items.map((item) => (
              <EditorCard item={item} key={item.id} base="/blog" />
            ))}
          </div>
        </section>
      )}
      <Cta />
    </>
  );
}
