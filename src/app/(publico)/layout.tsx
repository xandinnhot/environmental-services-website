import type { ReactNode } from "react";
import { Footer, Header } from "@/components/shell";
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="conteudo">{children}</main>
      <Footer />
    </>
  );
}
