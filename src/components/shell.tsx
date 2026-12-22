import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  FileText,
  Flower2,
  Landmark,
  Map,
  MessageCircle,
  Mountain,
  ScanSearch,
  ShieldCheck,
  Sprout,
  Trees,
} from "lucide-react";
import type { ReactNode } from "react";
import { getServices, getSettings, whatsApp } from "@/lib/db";
import type { Editorial } from "@/lib/db";
import type { Service, Settings } from "@/lib/content";
import { absolute } from "@/lib/seo";

import { SiteNav } from "@/components/site-nav";
import { navigation } from "@/lib/navigation";
const icons = {
  clipboard: ClipboardCheck,
  search: ScanSearch,
  shield: ShieldCheck,
  sprout: Sprout,
  file: FileText,
  flower: Flower2,
  building: Building2,
  tree: Trees,
  mountain: Mountain,
  map: Map,
};
export const audienceIcons = [Trees, BriefcaseBusiness, Building2, Landmark];
export function Brand({ settings }: { settings: Settings }) {
  return (
    <Link
      prefetch={false}
      href="/"
      className="brand"
      aria-label={settings.brand + " — Início"}
    >
      <Image
        src={settings.logo || "/rg.svg"}
        alt=""
        width={46}
        height={46}
        unoptimized
        className="brand-mark"
      />
      <span>
        <strong>{settings.brand}</strong>
        <small>{settings.subtitle}</small>
      </span>
    </Link>
  );
}
export async function Header() {
  const settings = await getSettings();
  return (
    <header className="header">
      <div className="wrap head-inner">
        <Brand settings={settings} />
        <SiteNav />
      </div>
    </header>
  );
}
export async function Footer() {
  const [settings, services] = await Promise.all([
    getSettings(),
    getServices(),
  ]);
  const wa = whatsApp(settings.whatsapp);
  return (
    <>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <Brand settings={settings} />
            <p>
              Soluções técnicas em engenharia florestal
              <br /> e consultoria ambiental.
            </p>
          </div>
          <div>
            <h2>Institucional</h2>
            {navigation.slice(1).map(([title, href]) => (
              <Link prefetch={false} key={href} href={href}>
                {title}
              </Link>
            ))}
            <Link prefetch={false} href="/galeria">
              Galeria
            </Link>
          </div>
          <div>
            <h2>Serviços</h2>
            {services.slice(0, 5).map((s) => (
              <Link prefetch={false} key={s.slug} href={"/servicos/" + s.slug}>
                {s.title}
              </Link>
            ))}
            <Link prefetch={false} href="/servicos">
              Ver todos
            </Link>
          </div>
          <div>
            <h2>Contato</h2>
            <Link prefetch={false} href="/solicitar-orcamento">
              Solicite um orçamento <ArrowUpRight size={13} />
            </Link>
            {settings.email && (
              <a href={"mailto:" + settings.email}>{settings.email}</a>
            )}
            {wa && <a href={wa}>WhatsApp</a>}
            {settings.instagram && <a href={settings.instagram}>Instagram</a>}
            {settings.linkedin && <a href={settings.linkedin}>LinkedIn</a>}
          </div>
        </div>
        <div className="wrap footer-base">
          <span>
            © {new Date().getFullYear()} {settings.brand}
          </span>
          <div>
            <Link prefetch={false} href="/politica-de-privacidade">
              Política de privacidade
            </Link>
            <Link prefetch={false} href="/termos-de-uso">
              Termos de uso
            </Link>
          </div>
        </div>
      </footer>
      {wa && (
        <a className="whatsapp" href={wa} aria-label="Conversar no WhatsApp">
          <MessageCircle size={22} />
        </a>
      )}
    </>
  );
}
export function ServiceCard({
  service,
  heading: Heading = "h3",
}: {
  service: Service;
  heading?: "h2" | "h3";
}) {
  const Icon = icons[service.icon as keyof typeof icons] || FileText;
  return (
    <Link
      prefetch={false}
      className="service-card"
      href={"/servicos/" + service.slug}
    >
      <span className="service-icon">
        <Icon size={24} strokeWidth={1.5} />
      </span>
      <ArrowUpRight className="card-arrow" size={18} />
      <Heading className="card-title">{service.title}</Heading>
      <p>{service.summary}</p>
    </Link>
  );
}
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow">
      <span aria-hidden /> {children}
    </span>
  );
}
export function Cta() {
  return (
    <section className="cta">
      <div className="wrap cta-inner">
        <div>
          <SectionLabel>Converse com a Raquel</SectionLabel>
          <h2>Precisa de orientação técnica ambiental?</h2>
          <p>
            Entre em contato para conversar sobre as necessidades do seu
            projeto.
          </p>
        </div>
        <Link
          prefetch={false}
          className="button button-sand"
          href="/solicitar-orcamento"
        >
          Solicitar orçamento <ArrowUpRight size={17} />
        </Link>
      </div>
    </section>
  );
}
export function Intro({
  section,
  title,
  description,
}: {
  section: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="intro">
      <div className="wrap">
        <Breadcrumb items={[[section, ""]]} />
        <SectionLabel>{section}</SectionLabel>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}
export function Breadcrumb({ items }: { items: [string, string][] }) {
  const all: [string, string][] = [["Início", "/"], ...items];
  return (
    <>
      <nav className="breadcrumb" aria-label="Localização">
        {all.map(([label, href], i) => (
          <span key={label}>
            {i > 0 && <span aria-hidden> / </span>}
            {href ? (
              <Link prefetch={false} href={href}>
                {label}
              </Link>
            ) : (
              <span aria-current="page">{label}</span>
            )}
          </span>
        ))}
      </nav>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map(([name, href], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            ...(href ? { item: absolute(href) } : {}),
          })),
        }}
      />
    </>
  );
}
export function JsonLd({ value }: { value: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function EditorCard({
  item,
  base,
  heading: Heading = "h3",
}: {
  item: Editorial;
  base: string;
  heading?: "h2" | "h3";
}) {
  return (
    <Link
      prefetch={false}
      className="editor-card"
      href={base + "/" + item.slug}
    >
      {item.cover_url && (
        <Image
          src={item.cover_url}
          alt={item.cover_alt}
          width={640}
          height={420}
          unoptimized
        />
      )}
      <div>
        {item.published_at && (
          <time dateTime={item.published_at}>
            {formatDate(item.published_at)}
          </time>
        )}
        <Heading className="card-title">{item.title}</Heading>
        <p>{item.summary}</p>
        <span className="text-link">
          Ler mais <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(date.length === 10 ? date + "T12:00:00Z" : date));
export { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight };
