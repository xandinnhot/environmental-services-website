import { Intro } from "@/components/shell";
import { InquiryForm } from "@/components/inquiry-form";
import { getServices } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Solicitar orçamento",
  "Solicite um orçamento para serviços técnicos em engenharia florestal e consultoria ambiental.",
  "/solicitar-orcamento",
);
export default async function Quote({
  searchParams,
}: {
  searchParams: Promise<{ servico?: string }>;
}) {
  const [services, { servico }] = await Promise.all([
      getServices(),
      searchParams,
    ]),
    selected = services.find((s) => s.slug === servico)?.slug;
  return (
    <>
      <Intro
        section="Orçamento"
        title="Solicite um orçamento"
        description="Compartilhe as informações iniciais para que a Raquel possa avaliar o escopo do atendimento."
      />
      <section className="section wrap form-shell">
        <InquiryForm
          kind="quote"
          services={services}
          selected={selected}
          enabled={Boolean(
            services.length &&
            process.env.SUPABASE_SECRET_KEY &&
            process.env.RATE_LIMIT_SECRET,
          )}
        />
        <aside className="copy">
          <h2>O que informar?</h2>
          <p>
            Inclua a localização da área, o objetivo do serviço e o que já sabe
            sobre o projeto. Evite enviar documentos ou dados sensíveis no
            primeiro contato.
          </p>
        </aside>
      </section>
    </>
  );
}
