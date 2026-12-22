"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="section wrap">
      <h1>Conteúdo temporariamente indisponível</h1>
      <p>Tente novamente em instantes.</p>
      <button className="button button-dark" onClick={reset}>
        Tentar novamente
      </button>
    </div>
  );
}
