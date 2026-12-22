import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "./globals.css";
import { indexable, siteUrl } from "@/lib/env";
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Raquel Graffin | Engenharia e Consultoria Ambiental",
    template: "%s | Raquel Graffin",
  },
  description:
    "Engenharia florestal e consultoria ambiental para propriedades rurais, empresas, empreendimentos e instituições públicas.",
  icons: { icon: "/rg.svg" },
  robots: indexable
    ? { index: true, follow: true }
    : { index: false, follow: false },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#conteudo">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
