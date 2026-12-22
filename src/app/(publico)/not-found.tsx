import Link from "next/link";
export default function NotFound() {
  return (
    <div className="section wrap">
      <h1>Página não encontrada</h1>
      <p>
        O conteúdo solicitado pode ter sido movido ou ainda não foi publicado.
      </p>
      <Link className="button button-dark" href="/">
        Voltar ao início
      </Link>
    </div>
  );
}
