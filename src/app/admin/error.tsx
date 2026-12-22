"use client";
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="wrap admin-login" id="conteudo">
      <h1>Painel indisponível</h1>
      <p>Tente novamente em instantes.</p>
      <button className="button button-dark" onClick={reset}>
        Tentar novamente
      </button>
    </main>
  );
}
