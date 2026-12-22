import { test, expect } from "@playwright/test";

const email = process.env.TEST_ADMIN_EMAIL,
  password = process.env.TEST_ADMIN_PASSWORD;
const enabled =
  process.env.RUN_SUPABASE_E2E === "1" &&
  !!email &&
  !!password &&
  process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:54321";
test.skip(
  !enabled,
  "Requer Supabase local isolado e conta administrativa de teste.",
);

test("envia orçamento, gerencia rascunho, publicação e comentários", async ({
  page,
  browser,
}) => {
  const run = Date.now(),
    name = "Pessoa de teste " + run,
    title = "Artigo de teste " + run,
    slug = "artigo-teste-" + run;
  const visitor = await browser.newPage({
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000",
  });
  await visitor.goto("/solicitar-orcamento?servico=prad");
  await visitor.getByLabel("Nome completo").fill(name);
  await visitor.getByLabel("E-mail").fill("teste@example.com");
  await visitor.getByLabel("Telefone").fill("11999999999");
  await visitor.getByLabel("Cidade").fill("São Paulo");
  await visitor.getByLabel("Estado", { exact: true }).selectOption("SP");
  await visitor
    .getByLabel("Descreva sua necessidade")
    .fill("Solicitação automatizada no ambiente isolado.");
  await visitor.getByRole("checkbox").check();
  await visitor.getByRole("button", { name: "Enviar solicitação" }).click();
  await expect(visitor.getByRole("status")).toContainText("foi registrada");
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill(email!);
  await page.getByLabel("Senha", { exact: true }).fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page.getByRole("heading", { name: "Visão geral" }),
  ).toBeVisible();
  await page.goto("/admin/orcamentos");
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.goto("/admin/artigos/novo");
  await page.getByLabel("Título", { exact: true }).fill(title);
  await page.getByLabel("Endereço (slug)").fill(slug);
  await page
    .getByLabel("Resumo")
    .fill("Resumo para teste no ambiente isolado.");
  await page.locator(".tiptap").fill("Conteúdo editado no editor rico.");
  await page.getByRole("button", { name: "Salvar conteúdo" }).click();
  await expect(
    page.getByText("Conteúdo salvo.", { exact: true }),
  ).toBeVisible();
  await visitor.goto("/blog/" + slug);
  await expect(
    visitor.getByRole("heading", { name: "Página não encontrada" }),
  ).toBeVisible();
  await page.getByLabel("Publicação").selectOption("published");
  await page.getByRole("button", { name: "Salvar conteúdo" }).click();
  await expect(
    page.getByText("Alterações salvas.", { exact: true }),
  ).toBeVisible();
  await visitor.goto("/blog/" + slug);
  await expect(visitor.getByRole("heading", { name: title })).toBeVisible();
  await visitor.getByLabel("Nome completo").fill(name);
  const comment = "Comentário de validação " + run;
  await visitor.getByLabel("Seu comentário").fill(comment);
  await visitor.getByRole("checkbox").check();
  await visitor.getByRole("button", { name: "Enviar comentário" }).click();
  await expect(visitor.getByRole("status")).toContainText("para moderação");
  await visitor.reload();
  await expect(visitor.getByText(comment, { exact: true })).toHaveCount(0);
  await page.goto("/admin/comentarios");
  const record = page
    .locator(".admin-item")
    .filter({ hasText: comment })
    .first();
  await record.getByLabel("Situação").selectOption("approved");
  await record.getByRole("button", { name: "Atualizar situação" }).click();
  await expect(record.getByRole("status")).toContainText("Situação atualizada");
  await visitor.reload();
  await expect(visitor.getByText(comment, { exact: true })).toBeVisible();
  await visitor.close();
});
