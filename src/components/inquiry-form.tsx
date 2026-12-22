"use client";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitInquiry, unsubscribeNewsletter } from "@/lib/inquiry-action";
import { states, type InquiryKind } from "@/lib/inquiry";
import type { Service } from "@/lib/content";

export function InquiryForm({
  kind,
  enabled,
  services = [],
  selected,
  postId,
}: {
  kind: InquiryKind;
  enabled: boolean;
  services?: Service[];
  selected?: string;
  postId?: string;
}) {
  const [state, action, pending] = useActionState(submitInquiry, {
    message: "",
  });
  if (state.ok)
    return (
      <div className="notice" role="status">
        {state.message}
        {state.unsubscribe && (
          <>
            {" "}
            <Link className="underline" href={state.unsubscribe}>
              Cancelar inscrição
            </Link>
          </>
        )}
      </div>
    );
  const quote = kind === "quote",
    comment = kind === "comment",
    newsletter = kind === "newsletter";
  return (
    <form
      className="form"
      action={action}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
    >
      {!enabled && (
        <p className="notice">
          O envio pelo site está temporariamente indisponível.
        </p>
      )}
      {state.message && (
        <p className="notice" role="alert">
          {state.message}
        </p>
      )}
      <input name="kind" type="hidden" value={kind} />
      {postId && <input name="post_id" type="hidden" value={postId} />}
      <div className="trap" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <fieldset className="form" disabled={!enabled || pending}>
        <div className={newsletter || comment ? "form" : "form-grid"}>
          {!newsletter && (
            <label className="field">
              Nome completo
              <input name="name" autoComplete="name" maxLength={120} required />
            </label>
          )}
          {!comment && (
            <label className="field">
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>
          )}
          {quote && (
            <>
              <label className="field">
                Telefone
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  required
                />
              </label>
              <label className="field">
                Empresa (opcional)
                <input
                  name="company"
                  autoComplete="organization"
                  maxLength={160}
                />
              </label>
              <label className="field">
                Cidade
                <input
                  name="city"
                  autoComplete="address-level2"
                  maxLength={120}
                  required
                />
              </label>
              <label className="field">
                Estado
                <select
                  name="state"
                  autoComplete="address-level1"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>
                    Selecione o estado
                  </option>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
        {quote && (
          <label className="field">
            Serviço de interesse
            <select name="service_slug" defaultValue={selected || ""} required>
              <option value="" disabled>
                Selecione o serviço
              </option>
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
        )}
        {kind === "contact" && (
          <label className="field">
            Assunto
            <input name="subject" maxLength={160} required />
          </label>
        )}
        {!newsletter && (
          <label className="field">
            {quote
              ? "Descreva sua necessidade"
              : comment
                ? "Seu comentário"
                : "Mensagem"}
            <textarea
              name={quote ? "description" : "message"}
              minLength={comment ? 3 : 15}
              maxLength={comment ? 2500 : 4000}
              required
            />
          </label>
        )}
        <label className="check">
          <input type="checkbox" name="consent" required />
          <span>
            {newsletter
              ? "Aceito receber novidades por e-mail conforme a "
              : comment
                ? "Aceito a publicação do meu nome e comentário após moderação conforme a "
                : "Li e aceito a utilização dos meus dados para atendimento conforme a "}
            <Link href="/politica-de-privacidade" target="_blank">
              política de privacidade
            </Link>
            .
          </span>
        </label>
        <button type="submit" className="button button-dark">
          {pending
            ? "Enviando…"
            : quote
              ? "Enviar solicitação"
              : newsletter
                ? "Inscrever-se"
                : comment
                  ? "Enviar comentário"
                  : "Enviar mensagem"}{" "}
          <ArrowUpRight size={16} />
        </button>
      </fieldset>
    </form>
  );
}
export function UnsubscribeForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(unsubscribeNewsletter, {
    message: "",
  });
  return state.ok ? (
    <p className="notice" role="status">
      {state.message}
    </p>
  ) : (
    <form action={action} className="form">
      {state.message && (
        <p className="notice" role="alert">
          {state.message}
        </p>
      )}
      <input type="hidden" name="token" value={token} />
      <button className="button button-dark" disabled={pending}>
        Confirmar cancelamento
      </button>
    </form>
  );
}
