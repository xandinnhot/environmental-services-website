import Link from "next/link";
import { AuthForm } from "@/components/admin-auth-form";
import { hasDatabase } from "@/lib/env";
export const metadata = { title: "Recuperação de senha" };
export default function Recovery() {
  return (
    <main id="conteudo" className="wrap admin-login">
      <h1>Recuperar senha</h1>
      {!hasDatabase && (
        <p className="notice">
          Conecte o Supabase para habilitar a recuperação.
        </p>
      )}
      <AuthForm mode="recover" enabled={hasDatabase} />
      <Link href="/admin/login">Voltar ao login</Link>
    </main>
  );
}
