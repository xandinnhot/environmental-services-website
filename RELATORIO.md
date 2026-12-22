# Relatório técnico · Primeira versão local

**8 de dezembro de 2026**

A plataforma local apresenta os dez serviços de Raquel de Moraes Graffin, com identidade tipográfica em azul profundo, areia e off-white. O conteúdo institucional é preliminar. A fotografia aérea da página inicial é ilustrativa e foi criada para o site.

- Site em [127.0.0.1:3000](http://127.0.0.1:3000).
- Painel em [127.0.0.1:3000/admin/login](http://127.0.0.1:3000/admin/login).
- Screenshots em [desktop, 1440 px](artifacts/home-desktop.png) e [mobile, 390 px](artifacts/home-mobile.png).

## Stack e estrutura

| Área               | Versões principais                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------- |
| Ambiente           | Node.js 24.21.0, npm 11.19.0, Git 2.42.0.windows.2                                            |
| Aplicação          | Next.js 16.5.1, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5, Lucide 1.89.0             |
| Persistência       | Supabase CLI 3.5.0, supabase-js 2.120.0, SSR 0.12.7, PostgreSQL 17 no plano local do Supabase |
| Editor e validação | TipTap 3.35.2, Zod 4.6.7, sanitize-html 2.18.2, Sharp 0.35.6                                  |
| Qualidade          | ESLint 9.39.5, Prettier 3.10.2, Vitest 5.1.2, PGlite 0.6.2 e Playwright 1.65.2                |

- `src/app/(publico)` — rotas públicas, metadados e estados de conteúdo.
- `src/app/admin` — login, recuperação, sessão, painel, editor e gestão.
- `src/components` e `src/lib` — interface, Server Actions, dados, segurança e SEO.
- `supabase` — configuração local e migration com RLS, auditoria e Storage.
- `public` — monograma, contornos e imagem WebP. `tests` reúne suites e `artifacts` contém as capturas.

## Páginas e classificação

| Componente                                                                                                            | Classificação                | Evidência                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Início, Sobre, Serviços e dez páginas de serviço                                                                      | IMPLEMENTED AND VERIFIED     | Navegação, metadados estruturados e rotas conferidos no Edge                                                             |
| Blog, portfólio e galeria sem conteúdo publicado                                                                      | IMPLEMENTED AND VERIFIED     | Listagens, busca, estados vazios e páginas inexistentes conferidos no navegador                                          |
| Publicação editorial, páginas de detalhe com dados e ampliação de fotos                                               | IMPLEMENTED BUT NOT VERIFIED | UI e dados implementados, aguardam teste com o Supabase completo                                                         |
| Contato, orçamento, termos e privacidade                                                                              | IMPLEMENTED AND VERIFIED     | Páginas, preenchimento contextual, consentimento e estado local desabilitado                                             |
| Envio de contato, orçamento e captação                                                                                | BLOCKED                      | Persistência SQL verificada em isolamento. Envio pelo site e leitura pelo painel dependem da instância Supabase          |
| Acesso anônimo ao painel, recuperação pública e headers administrativos                                               | IMPLEMENTED AND VERIFIED     | Rotas protegidas retornam redirecionamento. Login e tela de recuperação renderizam                                       |
| Login real, recuperação por e-mail, logout e manutenção de sessão                                                     | BLOCKED                      | Requer Supabase Auth executando localmente e conta administrativa                                                        |
| Dashboard, artigos, serviços, projetos, galeria, moderação, mensagens, orçamentos, newsletter, configurações e perfil | IMPLEMENTED BUT NOT VERIFIED | Telas e ações foram compiladas. A suite ponta a ponta aguarda conta local                                                |
| PostgreSQL, RLS, papéis, auditoria, moderação, persistência e limite de envios                                        | IMPLEMENTED AND VERIFIED     | Migration aplicada e testada em PostgreSQL isolado via PGlite                                                            |
| Bucket privado e fluxo de uploads                                                                                     | IMPLEMENTED BUT NOT VERIFIED | Regras de visibilidade e associação testadas no PostgreSQL. Storage, upload e download reais aguardam instância Supabase |
| SEO, canonical, Open Graph, JSON-LD, robots e sitemap                                                                 | IMPLEMENTED AND VERIFIED     | Rotas e marcação locais conferidas. Indexação depende do domínio HTTPS aprovado                                          |
| SMTP configurável e newsletter com opt-in/cancelamento                                                                | IMPLEMENTED BUT NOT VERIFIED | SMTP necessita configuração. Disparo editorial em lote depende de definição futura                                       |
| Contas públicas, área de membros, loja, pagamentos, anúncios, idiomas e monetização                                   | NOT IMPLEMENTED              | Flags reservadas para especificação futura                                                                               |

## Verificações executadas

| Verificação                                     | Resultado                                                                                                                                |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript strict                               | Aprovado                                                                                                                                 |
| ESLint                                          | Aprovado                                                                                                                                 |
| Vitest                                          | 12 aprovados, sendo 6 unitários e 6 SQL                                                                                                  |
| Playwright com Edge 158                         | 8 aprovados e 1 fluxo integrado ignorado pela ausência de Supabase local                                                                 |
| Build de produção                               | Aprovado, com 16 páginas estáticas geradas e rotas dinâmicas compiladas                                                                  |
| Verificação de rotas                            | 13 rotas públicas previstas, os 10 serviços, 404 de conteúdo privado/inexistente e 307 de rota administrativa anônima                    |
| Responsividade                                  | 375, 390, 768, 1024, 1440 e 1920 px nas páginas inicial, serviços e orçamento                                                            |
| Inspeção visual                                 | Capturas desktop e mobile no Edge, com inspeção da fotografia, tipografia, contraste e navegação móvel                                   |
| RLS e privacidade                               | Leitura anônima limitada a conteúdo público. Escrita e leitura administrativa condicionadas ao papel. Dados pessoais permanecem privados |
| Persistência e reinicialização                  | Orçamento registrado com papel de serviço, base exportada e reaberta no PostgreSQL WASM, registro visível apenas para administração      |
| Auditoria de dependências de produção           | `npm audit --omit=dev` reportou 0 vulnerabilidades na execução                                                                           |
| Supabase completo, autenticação, SMTP e Storage | Bloqueados no ambiente atual. Sem Docker e credenciais. A verificação SQL usa PostgreSQL WASM com schemas auxiliares de teste            |

### Lighthouse

Lighthouse 13.7.0 no build de produção, com o Edge em loopback.

| Página         | Perfil  | Desempenho | Acessibilidade | Boas práticas | SEO |
| -------------- | ------- | ---------: | -------------: | ------------: | --: |
| Página inicial | Mobile  |         98 |            100 |           100 |  69 |
| Serviços       | Desktop |        100 |            100 |           100 |  69 |

A nota de SEO foi limitada pela regra que impede a indexação do ambiente local. Os resultados refletem duas páginas em condições de laboratório. Relatórios brutos em [Início mobile](artifacts/lighthouse-home-mobile.json) e [Serviços desktop](artifacts/lighthouse-servicos-desktop.json).

## Como executar e validar o banco

Execute `npm ci` e `npm run dev` nesta pasta. Para o banco, configure um Supabase isolado, aplique a migration, adicione as chaves e o segredo do limitador em `.env.local` e crie a conta administrativa. O [guia de operação](docs/OPERATIONS.pt-BR.md) apresenta os comandos, a autorização por UUID, o Storage, a recuperação de senha e o roteiro de testes. O [roteiro de release](docs/RELEASE.md) reúne os passos de preparação para a publicação.

## Pendências e próximos passos

1. Habilitar e testar Supabase Auth, Storage e Data API em uma instância de desenvolvimento dedicada. Rodar o Playwright integrado com uma conta de teste e validar envio de orçamento, login, publicação, moderação e upload.
2. Receber foto, logotipo final, e-mail, WhatsApp, redes e material autorizado de portfólio. Revisar os textos institucionais, os rascunhos e os avisos legais. Veja [CONTENT_PENDING.md](CONTENT_PENDING.md).
3. Definir retenção operacional, tratamento de backups e rotina de limpeza de arquivos órfãos. O prazo atual é uma configuração de referência.
4. Configurar proxy com IP verificado, aplicar a revisão de CSP e executar novamente as auditorias no ambiente final. Veja [SECURITY.md](SECURITY.md).
5. Validar domínio, HTTPS, recuperação de senha por e-mail e metadados antes de considerar a publicação. A entrega atual está limitada ao ambiente local.
