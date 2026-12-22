import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { logOut } from "@/lib/auth-actions";
const links = [
  ["Visão geral", "/admin"],
  ["Artigos", "/admin/artigos"],
  ["Serviços", "/admin/servicos"],
  ["Portfólio", "/admin/portfolio"],
  ["Galeria", "/admin/galeria"],
  ["Comentários", "/admin/comentarios"],
  ["Orçamentos", "/admin/orcamentos"],
  ["Mensagens", "/admin/mensagens"],
  ["Newsletter", "/admin/newsletter"],
  ["Configurações", "/admin/configuracoes"],
  ["Perfil", "/admin/perfil"],
];
export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="wrap admin-frame">
      <aside>
        <nav className="admin-nav" aria-label="Administração">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <form action={logOut} className="admin-compact">
          <button className="button button-outline">Sair</button>
        </form>
      </aside>
      <main className="admin-main" id="conteudo">
        {children}
      </main>
    </div>
  );
}
