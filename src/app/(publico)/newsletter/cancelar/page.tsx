import { Intro } from "@/components/shell";
import { UnsubscribeForm } from "@/components/inquiry-form";
export const metadata = {
  title: "Cancelar inscrição",
  robots: { index: false, follow: false },
};
export default async function Cancel({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <>
      <Intro section="Newsletter" title="Cancelar inscrição" />
      <section className="section wrap">
        {typeof token === "string" && /^[a-f0-9]{64}$/.test(token) ? (
          <UnsubscribeForm token={token} />
        ) : (
          <p>Link de cancelamento inválido.</p>
        )}
      </section>
    </>
  );
}
