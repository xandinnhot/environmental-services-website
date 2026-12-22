import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin-auth-form";
import { getAdmin } from "@/lib/admin-auth";
import { hasDatabase } from "@/lib/env";
export const metadata = { title: "Entrar" };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ atualizada?: string; erro?: string }>;
}) {
  if (await getAdmin()) redirect("/admin");
  const { atualizada, erro } = await searchParams;
  return (
    <main id="conteudo" className="wrap admin-login">
      <h1>Acesso administrativo</h1>
      {!hasDatabase && (
        <p className="notice">
          Conecte o Supabase para habilitar o acesso ao painel.
        </p>
      )}
      {atualizada && (
        <p role="status" className="notice">
          Senha atualizada. Entre com a nova senha.
        </p>
      )}
      {erro && (
        <p role="alert" className="notice">
          O link de recuperação é inválido ou expirou.
        </p>
      )}
      <AuthForm mode="login" enabled={hasDatabase} />
      <Link href="/admin/recuperar-senha">Esqueci a senha</Link>
    </main>
  );
}
