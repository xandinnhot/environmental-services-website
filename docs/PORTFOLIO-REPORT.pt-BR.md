# Relatório de preparação do portfólio

**17 de dezembro de 2026 · environmental-services-website**

O diretório local `raquel-graffin-ambiental` corresponde ao site de serviços ambientais da **Engenheira Florestal Me. Raquel de Moraes Graffin**. A identidade aparece no conteúdo inicial do aplicativo e na página Sobre. O portfólio foi preparado sobre o aplicativo existente em Windows, com Node.js 24.21.0 e npm 11.19.0.

## Escopo e entregas

| Entrega                     | Arquivos                                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Apresentação multilíngue    | [README em inglês](../README.md), [francês](../README.fr.md) e [português](../README.pt-BR.md)                         |
| Estudo de caso e divulgação | [CASE-STUDY.md](CASE-STUDY.md) e [PROMOTION.md](PROMOTION.md), com LinkedIn e currículo em inglês, francês e português |
| Auditoria                   | [AUDIT.md](AUDIT.md), com arquitetura, evidências, prioridades e riscos residuais                                      |
| Operação e hospedagem       | [OPERATIONS.pt-BR.md](OPERATIONS.pt-BR.md), [RELEASE.md](RELEASE.md) e configuração existente `netlify.toml`           |
| GitHub Actions              | [ci.yml](../.github/workflows/ci.yml), com permissões somente de leitura e ações fixadas por commit                    |
| Verificação e captura       | `playwright.config.ts`, `tests/e2e/public.spec.ts` e [scripts/capture-portfolio.mjs](../scripts/capture-portfolio.mjs) |
| Escopo das ferramentas      | `eslint.config.mjs` e `.prettierignore` excluem o cache gerado por builds locais do Netlify                            |
| Registro da execução        | `PLANS.md`, `RELATORIO.md` e este relatório                                                                            |

O guia técnico antes concentrado no README foi consolidado no guia de operação em português e no roteiro de publicação. As páginas, a folha de estilos, os recursos visuais e a migration SQL existentes foram preservados. Os testes passaram a gravar imagens de diagnóstico em sua própria saída, mantendo as imagens de portfólio independentes da execução de CI.

## Capturas reais

As imagens foram renderizadas no navegador com o build local de produção, em loopback, usando o catálogo inicial. A captura de orçamento registra o serviço pré-selecionado e o estado do formulário no ambiente sem Supabase. O relatório preserva as capturas anteriores em `artifacts/`.

| Captura                                                               | Rota                                | Viewport                        |
| --------------------------------------------------------------------- | ----------------------------------- | ------------------------------- |
| [Início desktop](../artifacts/portfolio/home-desktop.png)             | `/`                                 | 1440 × 1000                     |
| [Início mobile](../artifacts/portfolio/home-mobile.png)               | `/`                                 | 390 × 844                       |
| [Catálogo desktop](../artifacts/portfolio/services-desktop.png)       | `/servicos`                         | 1440 × 1000, PNG de 1440 × 1930 |
| [Orçamento mobile](../artifacts/portfolio/service-request-mobile.png) | `/solicitar-orcamento?servico=prad` | 390 × 844, PNG de 390 × 2204    |

## Validação

| Verificação                           | Resultado observado                                                                                                                                                         |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalação limpa                      | `npm ci` concluiu com 476 pacotes adicionados e 483 auditados, sem vulnerabilidades reportadas.                                                                             |
| ESLint                                | Aprovado após excluir o conteúdo gerado em `.netlify/`. A primeira execução também analisou esse cache de uma tentativa anterior.                                           |
| TypeScript                            | `npm run typecheck` aprovado.                                                                                                                                               |
| Vitest                                | `npm test` aprovou 12 testes unitários e de integração SQL em dois arquivos.                                                                                                |
| Build                                 | `npm run build` aprovado. O Next.js gerou 16 páginas estáticas e compilou as rotas dinâmicas e o proxy.                                                                     |
| Playwright contra o build de produção | 8 cenários públicos passaram no Edge. 1 cenário autenticado foi ignorado por falta de Supabase local configurado. O relatório local fica em `playwright-report/index.html`. |
| Auditoria de dependências             | `npm audit --json` retornou 0 vulnerabilidades conhecidas.                                                                                                                  |
| Credenciais                           | Gitleaks 8.30.1 inspecionou o índice Git com redação total e retornou 0 ocorrências. Este resultado cobre os padrões reconhecidos pela ferramenta.                          |
| GitHub Actions                        | `actionlint` 1.7.12 aprovou o YAML. A execução hospedada no Linux concluiu com sucesso. Instalação, lint, TypeScript, Vitest, build e Playwright passaram.                  |
| Documentação e capturas               | Links relativos verificados em 16 arquivos Markdown. Quatro PNGs visualmente inspecionados, incluindo as capturas inteiras do catálogo e do formulário.                     |

A suíte pública cobre navegação, dez páginas de serviços, páginas inexistentes, proteção do painel, seleção contextual de orçamento, cabeçalhos e responsividade em seis larguras de 375 a 1920 px. Os testes de banco usam PGlite e cobrem políticas de acesso, conteúdo publicado, escrita autorizada, persistência e limitação de envios em uma base isolada.

## Git, riscos e pendências

Foi inicializado um repositório Git isolado na pasta do aplicativo. O commit `fd4f12a` com 107 arquivos está enviado para [`xandinnhot/environmental-services-website`](https://github.com/xandinnhot/environmental-services-website), branch `main`. O repositório está privado enquanto aguarda a confirmação final para torná-lo público. A pasta pai conserva seu Git existente. A pasta `.git`, as saídas de build, os relatórios de teste e arquivos `.env` locais ficam fora do conteúdo enviado.

- **Permissão da cliente.** O solicitante confirmou autorização da cliente para apresentar o projeto. Os materiais descrevem o trabalho como um projeto para cliente e não revelam o vínculo familiar. A pasta não contém licença separada que estabeleça direitos sobre textos, identidade visual ou imagens da cliente.
- **Fluxos com Supabase.** A execução local deste relatório não tinha Docker nem instância de teste configurada. Login administrativo, recuperação por e-mail, upload, envio real de orçamento e moderação ponta a ponta exigem uma instância isolada de Supabase. Os testes SQL locais não substituem essa verificação.
- **Hospedagem.** A URL `incredible-semolina-0c6020.netlify.app` do print ainda retorna a página 404. Na conta Netlify conectada, identifiquei o app de arquivos enviados publicado em 8 de dezembro e confirmei que a página da Raquel está ativa em [celadon-bonbon-4451ba.netlify.app](https://celadon-bonbon-4451ba.netlify.app/). Não fiz novo deploy nem substituí a produção. A conexão GitHub do app e o ensaio de um deploy vinculado continuam pendentes.
- **Produção e dados reais.** Verifique a origem do IP usada pelo limitador, o escopo das chaves, a retenção, os backups e as políticas do ambiente antes de habilitar formulários públicos. Veja a [auditoria](AUDIT.md).
- **Publicação.** O primeiro commit e o push ao repositório privado foram feitos. A execução do GitHub Actions passou. Falta confirmar a visibilidade pública do repositório. O site já está público no endereço funcional acima; a URL antiga do print segue sem funcionamento.
