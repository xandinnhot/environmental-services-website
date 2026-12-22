import { Intro } from "@/components/shell";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Termos de uso",
  "Condições de acesso e utilização do site de Raquel Graffin.",
  "/termos-de-uso",
);
export default function Terms() {
  return (
    <>
      <Intro section="Informações legais" title="Termos de uso" />
      <section className="section wrap">
        <div className="copy">
          <h2>Conteúdo e serviços</h2>
          <p>
            O site apresenta serviços e materiais informativos. O escopo de um
            atendimento técnico é definido de acordo com a solicitação e as
            informações do caso.
          </p>
          <h2>Formulários e comentários</h2>
          <p>
            Envie informações pertinentes ao atendimento. Comentários passam por
            moderação. Evite incluir dados pessoais de terceiros, documentos
            sensíveis ou informações confidenciais nos formulários públicos.
          </p>
          <h2>Contato</h2>
          <p>
            Encaminhe dúvidas pela <a href="/contato">página de contato</a>.
          </p>
          <p>Texto preliminar sujeito à revisão da responsável pelo site.</p>
        </div>
      </section>
    </>
  );
}
