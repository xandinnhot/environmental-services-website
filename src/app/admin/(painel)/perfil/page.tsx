import { AuthForm } from "@/components/admin-auth-form";
import { ActionForm, Field } from "@/components/admin-fields";
import { saveProfile } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/admin-auth";
export const metadata = { title: "Perfil" };
export default async function Profile() {
  const { db, user } = await requireAdmin();
  const { data, error } = await db
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Falha ao consultar perfil.");
  return (
    <>
      <h1>Perfil</h1>
      <p>{user.email}</p>
      <ActionForm action={saveProfile} label="Salvar perfil">
        <Field
          row={data || {}}
          name="display_name"
          label="Nome de exibição"
          required
          max={120}
        />
      </ActionForm>
      <section className="section">
        <h2>Alterar senha</h2>
        <AuthForm mode="password" />
      </section>
    </>
  );
}
