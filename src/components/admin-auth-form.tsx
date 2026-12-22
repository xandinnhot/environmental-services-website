"use client";
import { useActionState } from "react";
import { changePassword, logIn, recover } from "@/lib/auth-actions";
export function AuthForm({
  mode,
  enabled = true,
}: {
  mode: "login" | "recover" | "password";
  enabled?: boolean;
}) {
  const [state, action, pending] = useActionState(
    mode === "login" ? logIn : mode === "recover" ? recover : changePassword,
    { message: "" },
  );
  return (
    <form className="form" action={action}>
      {state.message && (
        <p role={state.ok ? "status" : "alert"} className="notice">
          {state.message}
        </p>
      )}
      <fieldset disabled={!enabled || pending} className="form">
        {mode !== "password" && (
          <label className="field">
            E-mail
            <input required type="email" name="email" autoComplete="username" />
          </label>
        )}
        {mode !== "recover" && (
          <label className="field">
            {mode === "password" ? "Nova senha" : "Senha"}
            <input
              required
              type="password"
              name="password"
              minLength={mode === "password" ? 12 : undefined}
              maxLength={mode === "password" ? 128 : 256}
              autoComplete={
                mode === "password" ? "new-password" : "current-password"
              }
            />
          </label>
        )}
        {mode === "password" && (
          <label className="field">
            Confirmar nova senha
            <input
              required
              type="password"
              name="confirm"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
            />
          </label>
        )}
        <button className="button button-dark">
          {pending
            ? "Aguarde…"
            : mode === "login"
              ? "Entrar"
              : mode === "recover"
                ? "Solicitar recuperação"
                : "Alterar senha"}
        </button>
      </fieldset>
    </form>
  );
}
