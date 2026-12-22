import { Intro } from "@/components/shell";
import { InquiryForm } from "@/components/inquiry-form";
import { getSettings, whatsApp } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Contato",
  "Converse com Raquel Graffin sobre engenharia florestal e consultoria ambiental.",
  "/contato",
);
export default async function Contact() {
  const settings = await getSettings(),
    wa = whatsApp(settings.whatsapp);
  return (
    <>
      <Intro
        section="Contato"
        title="Vamos conversar?"
        description="Entre em contato para tirar dúvidas ou conversar sobre seu projeto."
      />
      <section className="section wrap form-shell">
        <InquiryForm
          kind="contact"
          enabled={Boolean(
            process.env.SUPABASE_SECRET_KEY && process.env.RATE_LIMIT_SECRET,
          )}
        />
        <aside className="copy">
          <h2>Canais de atendimento</h2>
          {settings.email && (
            <p>
              <a href={"mailto:" + settings.email}>{settings.email}</a>
            </p>
          )}
          {wa && (
            <p>
              <a href={wa}>WhatsApp</a>
            </p>
          )}
          <p>
            Se já souber qual serviço procura, use o{" "}
            <a href="/solicitar-orcamento">formulário de orçamento</a>.
          </p>
        </aside>
      </section>
    </>
  );
}
