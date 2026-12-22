"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { navigation } from "@/lib/navigation";
export function SiteNav() {
  const path = usePathname();
  const current = (href: string) =>
    path === href || (href !== "/" && path.startsWith(href + "/"));
  const links = navigation.map(([title, href]) => (
    <Link
      prefetch={false}
      key={href}
      href={href}
      aria-current={current(href) ? "page" : undefined}
    >
      {title}
    </Link>
  ));
  return (
    <>
      <nav className="desktop-menu" aria-label="Menu principal">
        {links}
      </nav>
      <Link
        prefetch={false}
        href="/solicitar-orcamento"
        className="button button-outline head-cta"
      >
        Solicitar orçamento <ArrowUpRight size={16} />
      </Link>
      <details className="mobile-menu" key={path}>
        <summary aria-label="Menu principal">
          <Menu size={24} />
        </summary>
        <nav aria-label="Menu móvel">
          {links}
          <Link prefetch={false} href="/solicitar-orcamento">
            Solicitar orçamento <ArrowUpRight size={16} />
          </Link>
        </nav>
      </details>
    </>
  );
}
