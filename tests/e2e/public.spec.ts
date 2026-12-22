import { test, expect } from "@playwright/test";

test("navega entre as páginas públicas e os dez serviços", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Engenharia ambiental",
  );
  await page.getByRole("link", { name: "Conheça nossos serviços" }).click();
  const links = page.locator(".service-card");
  await expect(links).toHaveCount(10);
  const hrefs = await links.evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute("href")!),
  );
  for (const href of hrefs) {
    const result = await request.get(href);
    expect(result.status(), href).toBe(200);
    expect(await result.text()).toContain("application/ld+json");
  }
  for (const url of [
    "/sobre",
    "/blog",
    "/portfolio",
    "/galeria",
    "/contato",
    "/solicitar-orcamento",
    "/politica-de-privacidade",
    "/termos-de-uso",
    "/robots.txt",
    "/sitemap.xml",
  ]) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
  for (const url of [
    "/servicos/inexistente",
    "/blog/rascunho-car",
    "/portfolio/inexistente",
  ]) {
    await page.goto(url);
    await expect(
      page.getByRole("heading", { name: "Página não encontrada" }),
    ).toBeVisible();
  }
});

test("abre o orçamento com serviço contextual e protege as rotas administrativas", async ({
  page,
  request,
}) => {
  await page.goto("/servicos/prad");
  await page
    .locator("main")
    .getByRole("link", { name: "Solicitar orçamento" })
    .click();
  await expect(page.getByLabel("Serviço de interesse")).toHaveValue("prad");
  await expect(
    page.getByRole("link", { name: "política de privacidade" }).first(),
  ).toBeVisible();
  if (!process.env.RUN_SUPABASE_E2E)
    await expect(
      page.getByRole("button", { name: "Enviar solicitação" }),
    ).toBeDisabled();
  for (const url of [
    "/admin",
    "/admin/artigos/novo",
    "/admin/orcamentos",
    "/admin/configuracoes",
  ]) {
    const result = await request.get(url, { maxRedirects: 0 });
    expect(result.status(), url).toBe(307);
    expect(result.headers().location).toBe("/admin/login");
  }
  const result = await request.get("/admin/login");
  expect(result.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  expect(result.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  await page.goto("/admin/login");
  await expect(
    page.getByRole("heading", { name: "Acesso administrativo" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Esqueci a senha" }).click();
  await expect(
    page.getByRole("heading", { name: "Recuperar senha" }),
  ).toBeVisible();
});

for (const width of [375, 390, 768, 1024, 1440, 1920]) {
  test("sem overflow a " + width + " px", async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width <= 770 ? 844 : 1000 });
    for (const path of ["/", "/servicos", "/solicitar-orcamento"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
      if (path === "/" && [390, 1440].includes(width)) {
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator(".hero-visual img")).toHaveJSProperty(
          "complete",
          true,
        );
        expect(
          await page
            .locator(".hero-visual img")
            .evaluate((img) => (img as HTMLImageElement).naturalWidth),
        ).toBeGreaterThan(0);
        await page.screenshot({
          path: testInfo.outputPath("home.png"),
          animations: "disabled",
        });
      }
    }
    if (width === 390) {
      await page.goto("/");
      await page.locator(".mobile-menu summary").focus();
      await page.keyboard.press("Enter");
      await expect(
        page.getByRole("navigation", { name: "Menu móvel" }),
      ).toBeVisible();
      await page
        .getByRole("navigation", { name: "Menu móvel" })
        .getByRole("link", { name: "Sobre" })
        .click();
      await expect(
        page.getByRole("heading", { name: "Raquel de Moraes Graffin" }),
      ).toBeVisible();
    }
  });
}
