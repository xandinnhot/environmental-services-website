import { Cta, Empty, Intro, ServiceCard } from "@/components/shell";
import { getServices } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Serviços",
  "Licenciamento, perícia, auditoria, restauração, laudos e outros serviços de engenharia florestal e consultoria ambiental.",
  "/servicos",
);
export default async function Services() {
  const services = await getServices();
  return (
    <>
      <Intro
        section="Serviços"
        title="Soluções ambientais"
        description="Conheça as áreas de atuação em engenharia florestal e consultoria ambiental."
      />
      <section className="wrap section" aria-label="Serviços disponíveis">
        {services.length ? (
          <div className="service-grid">
            {services.map((service) => (
              <ServiceCard heading="h2" service={service} key={service.slug} />
            ))}
          </div>
        ) : (
          <Empty>
            Consulte a disponibilidade de serviços pela página de contato.
          </Empty>
        )}
      </section>
      <Cta />
    </>
  );
}
