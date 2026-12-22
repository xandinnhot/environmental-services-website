import { AuthForm } from "@/components/admin-auth-form";
import { requireAdmin } from "@/lib/admin-auth";
export const metadata = { title: "Redefinir senha" };
export default async function Reset() {
  await requireAdmin();
  return (
    <main id="conteudo" className="wrap admin-login">
      <h1>Definir nova senha</h1>
      <AuthForm mode="password" />
    </main>
  );
}
