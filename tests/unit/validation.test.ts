import { describe, expect, it } from "vitest";
import { inquirySchema } from "../../src/lib/inquiry";
import {
  cleanRichText,
  readMinutes,
  renderRichText,
  safeMedia,
} from "../../src/lib/safety";
import { initialServices } from "../../src/lib/content";

describe("solicitação de orçamento", () => {
  const quote = {
    kind: "quote",
    name: "Pessoa Teste",
    email: " PESSOA@example.com ",
    phone: "(11) 99999-9999",
    company: "",
    city: "São Paulo",
    state: "SP",
    service_slug: "licenciamento-ambiental",
    description: "Preciso de orientação para um empreendimento rural.",
    consent: "on",
  };
  it("valida e normaliza os dados", () =>
    expect(inquirySchema.parse(quote)).toMatchObject({
      email: "pessoa@example.com",
      state: "SP",
    }));
  it("exige consentimento, UF válida e telefone", () => {
    for (const change of [
      { consent: "off" },
      { state: "ZZ" },
      { phone: "9999" },
      { service_slug: "../../admin" },
    ])
      expect(inquirySchema.safeParse({ ...quote, ...change }).success).toBe(
        false,
      );
  });
});
describe("conteúdo público", () => {
  it("inclui dez serviços com endereços distintos", () =>
    expect(new Set(initialServices.map((item) => item.slug)).size).toBe(10));
  it("preserva estrutura editorial e aplica consentimento para vídeo", () => {
    const input =
      '<h2>Título</h2><p>Texto <strong>editado</strong></p><iframe src="https://www.youtube-nocookie.com/embed/abcdefghijk"></iframe>';
    expect(cleanRichText(input)).toContain("<strong>editado</strong>");
    expect(renderRichText(input)).toContain('data-video="abcdefghijk"');
    expect(renderRichText(input)).not.toContain("<iframe");
  });
  it("remove elementos e atributos fora da política de conteúdo", () => {
    const input =
      '<script>ignorar</script><img src="/media/photo.webp" onload="x" alt="Mapa"><a href="javascript:x()">Link</a><iframe src="https://videos.example.com/embed/abcdefghijk"></iframe>';
    const html = cleanRichText(input);
    expect(html).toContain('alt="Mapa"');
    for (const item of ["<script", "onload", "javascript:", "<iframe"])
      expect(html).not.toContain(item);
  });
  it("bloqueia mídia insegura e calcula tempo estimado", () => {
    expect(safeMedia("/media/imagem.webp")).toBe(true);
    expect(safeMedia("//example.com/image.webp")).toBe(false);
    expect(safeMedia("https://user:password@example.com/image.webp")).toBe(
      false,
    );
    expect(
      readMinutes("<p>" + Array(201).fill("texto").join(" ") + "</p>"),
    ).toBe(2);
  });
});
