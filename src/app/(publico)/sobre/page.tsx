import Image from "next/image";
import { Cta, Intro, SectionLabel } from "@/components/shell";
import { getSettings } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Sobre",
  "Conheça Raquel de Moraes Graffin e sua atuação em engenharia florestal e consultoria ambiental.",
  "/sobre",
);
export default async function About() {
  const settings = await getSettings();
  return (
    <>
      <Intro
        section="Sobre"
        title={settings.name}
        description="Engenheira florestal e mestre"
      />
      <section className="wrap section two-col">
        <div>
          <SectionLabel>Atuação profissional</SectionLabel>
          <h2>Engenharia florestal e consultoria ambiental</h2>
          <p>{settings.about}</p>
          <p>
            O trabalho considera as características de cada área, o objetivo do
            cliente e as informações disponíveis para orientar o escopo da
            análise ou do projeto.
          </p>
        </div>
        <div className="map-panel">
          {settings.portrait ? (
            <Image
              src={settings.portrait}
              alt={settings.name}
              width={600}
              height={500}
              unoptimized
            />
          ) : (
            <Image src="/rg.svg" width={100} height={100} alt="" />
          )}
        </div>
      </section>
      <Cta />
    </>
  );
}
