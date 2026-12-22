import { Intro } from "@/components/shell";
import { getSettings } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Política de privacidade",
  "Como são tratados os dados enviados pelo site.",
  "/politica-de-privacidade",
);
export default async function Policy() {
  const s = await getSettings();
  return (
    <>
      <Intro section="Privacidade" title="Política de privacidade" />
      <section className="section wrap">
        <div className="copy">
          <h2>Dados e finalidades</h2>
          <p>
            {s.name} utiliza os dados fornecidos nos formulários para responder
            mensagens e avaliar solicitações de orçamento. A inscrição na
            newsletter é opcional. Comentários aprovados exibem publicamente o
            nome e o texto enviados.
          </p>
          <h2>Retenção</h2>
          <p>
            O prazo de referência configurado é de {s.retention_days} dias.
            Alguns registros podem precisar ser conservados por prazo diferente,
            conforme a finalidade e as obrigações aplicáveis.
          </p>
          <h2>Cookies e mídias</h2>
          <p>
            O painel utiliza cookies essenciais de sessão. Vídeos incorporados,
            quando publicados, dependem de ação do visitante para carregar
            conteúdo do provedor externo. Ferramentas de publicidade e análise
            de audiência estão desativadas nesta versão.
          </p>
          <h2>Solicitações sobre seus dados</h2>
          <p>
            Use a <a href="/contato">página de contato</a> para solicitar
            acesso, correção ou exclusão. A confirmação de inscrição na
            newsletter disponibiliza um link para cancelar o recebimento.
          </p>
          <p>Texto preliminar sujeito à revisão da responsável pelo site.</p>
        </div>
      </section>
    </>
  );
}
