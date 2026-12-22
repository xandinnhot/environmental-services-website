# Site de serviços ambientais

[English](README.md) · [Français](README.fr.md) · [Português](README.pt-BR.md)

Aplicação full stack para uma atividade brasileira de engenharia florestal e consultoria ambiental. Reúne um catálogo público responsivo e uma área administrativa para gerenciar conteúdo e solicitações de orçamento. A interface está em português do Brasil.

**Site no ar:** [celadon-bonbon-4451ba.netlify.app](https://celadon-bonbon-4451ba.netlify.app/) · **Repositório:** [GitHub](https://github.com/xandinnhot/environmental-services-website)

![Captura local da página inicial em desktop](artifacts/portfolio/home-desktop.png)

[Início no celular](artifacts/portfolio/home-mobile.png) · [Catálogo em desktop](artifacts/portfolio/services-desktop.png) · [Orçamento no celular](artifacts/portfolio/service-request-mobile.png)

## Funcionalidades

- Dez páginas de serviços, áreas para projetos e artigos e formulário de orçamento com seleção contextual de serviço.
- Administração de conteúdo, moderação de comentários e gestão de solicitações de orçamento. O painel e as operações de gravação exigem uma conta Supabase autorizada.
- Políticas PostgreSQL de segurança por linha, mídia em bucket privado, validação de formulários e controle da publicação.
- Navegação responsiva, controles acessíveis por teclado, fontes locais e metadados para busca.

## Arquitetura

Next.js App Router e React servem a interface pública e o painel. Server Actions em TypeScript validam gravações com Zod e consultam Supabase Auth, PostgreSQL e Storage. O repositório inclui migrations SQL, testes isolados em PostgreSQL com PGlite e testes no navegador com Playwright.

| Caminho                      | Responsabilidade                                 |
| ---------------------------- | ------------------------------------------------ |
| `src/app/(publico)`          | Rotas públicas, orçamentos e páginas editoriais  |
| `src/app/admin`, `src/lib`   | Autorização, administração e acesso aos dados    |
| `supabase/migrations`        | Schema, papéis e políticas de acesso             |
| `tests`, `.github/workflows` | Verificações e integração contínua               |
| `artifacts/portfolio`        | Capturas de navegador do build local de produção |

## Execução local

Use Node.js 24 e npm na pasta do projeto.

```sh
npm ci
npm run dev
```

O catálogo inicial funciona com a configuração local padrão. Uma instância Supabase configurada habilita login, envio de formulários e conteúdo gerenciado. [Início](http://127.0.0.1:3000/) · [Login administrativo](http://127.0.0.1:3000/admin/login) · [Configuração detalhada](docs/OPERATIONS.pt-BR.md)

## Verificação

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

O Playwright usa Edge no Windows e Chromium no Linux. No Linux, instale o navegador com `npx playwright install --with-deps chromium`. O cenário autenticado no navegador usa uma instância Supabase local isolada e uma conta de teste. O relatório registra quais verificações foram executadas.

## Portfólio e publicação

As capturas mostram o design existente e o catálogo local. A imagem de abertura é ilustrativa. A autorização da cliente para publicar nome, textos e imagens está pendente. A configuração de GitHub e hospedagem está preparada para revisão local. [Estudo de caso](docs/CASE-STUDY.md) · [Auditoria](docs/AUDIT.md) · [Relatório de validação](docs/PORTFOLIO-REPORT.pt-BR.md) · [Preparação da publicação](docs/RELEASE.md)
