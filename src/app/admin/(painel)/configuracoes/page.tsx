import { ActionForm, Field, MediaField } from "@/components/admin-fields";
import { saveFlags, saveSettings } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/admin-auth";
export const metadata = { title: "Configurações" };
export default async function Settings() {
  const { db } = await requireAdmin();
  const [settings, flags] = await Promise.all([
    db.from("site_settings").select("*").eq("id", 1).single(),
    db
      .from("feature_flags")
      .select("key,enabled")
      .in("key", ["newsletter", "comments"]),
  ]);
  if (settings.error || flags.error)
    throw new Error("Falha ao consultar configurações.");
  const row = settings.data,
    on = (key: string) =>
      flags.data.some((flag) => flag.key === key && flag.enabled);
  return (
    <>
      <h1>Configurações</h1>
      <ActionForm action={saveSettings} label="Salvar configurações">
        <div className="form-grid">
          <Field row={row} name="brand" label="Marca" required max={80} />
          <Field
            row={row}
            name="subtitle"
            label="Subtítulo"
            required
            max={100}
          />
          <Field
            row={row}
            name="name"
            label="Nome profissional"
            required
            max={120}
          />
        </div>
        <Field
          row={row}
          name="headline"
          label="Título da página inicial"
          required
          max={180}
        />
        <Field
          row={row}
          name="introduction"
          label="Introdução"
          area
          required
          max={500}
        />
        <Field
          row={row}
          name="about"
          label="Apresentação profissional"
          area
          required
          max={3500}
        />
        <div className="form-grid">
          <MediaField name="logo" label="Logotipo" initial={row.logo} />
          <MediaField
            name="portrait"
            label="Fotografia profissional"
            initial={row.portrait}
          />
        </div>
        <div className="form-grid">
          <Field row={row} name="email" label="E-mail público" type="email" />
          <Field
            row={row}
            name="whatsapp"
            label="WhatsApp com código do país"
            type="tel"
          />
          <Field
            row={row}
            name="instagram"
            label="URL do Instagram"
            type="url"
          />
          <Field row={row} name="linkedin" label="URL do LinkedIn" type="url" />
          <Field
            row={row}
            name="retention_days"
            label="Prazo de referência para retenção (dias)"
            type="number"
            min={30}
            max={3650}
            required
          />
        </div>
      </ActionForm>
      <section className="section">
        <h2>Funcionalidades opcionais</h2>
        <ActionForm action={saveFlags} label="Salvar funcionalidades">
          <label className="check">
            <input
              type="checkbox"
              name="comments"
              defaultChecked={on("comments")}
            />{" "}
            Comentários moderados
          </label>
          <label className="check">
            <input
              type="checkbox"
              name="newsletter"
              defaultChecked={on("newsletter")}
            />{" "}
            Formulário de inscrição na newsletter
          </label>
        </ActionForm>
      </section>
    </>
  );
}
