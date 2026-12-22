import Link from "next/link";
import type { ReactNode } from "react";
export const metadata = {
  title: { default: "Administração", template: "%s | Administração" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin">
      <header className="admin-head">
        <div className="wrap">
          <Link href="/admin">Raquel Graffin · Administração</Link>
          <Link href="/">Ver site</Link>
        </div>
      </header>
      {children}
    </div>
  );
}
