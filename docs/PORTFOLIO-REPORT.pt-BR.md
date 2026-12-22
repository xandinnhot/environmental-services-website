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
| GitHub Actions                        | `actionlint` 1.7.12 aprovou o YAML. O runner hospedado e suas etapas no Linux aguardam a primeira execução autorizada.                                                      |
| Documentação e capturas               | Links relativos verificados em 16 arquivos Markdown. Quatro PNGs visualmente inspecionados, incluindo as capturas inteiras do catálogo e do formulário.                     |

A suíte pública cobre navegação, dez páginas de serviços, páginas inexistentes, proteção do painel, seleção contextual de orçamento, cabeçalhos e responsividade em seis larguras de 375 a 1920 px. Os testes de banco usam PGlite e cobrem políticas de acesso, conteúdo publicado, escrita autorizada, persistência e limitação de envios em uma base isolada.

## Git, riscos e pendências

Foi inicializado um repositório Git isolado na pasta do aplicativo, com branch inicial `main`, 107 arquivos no índice para revisão, sem primeiro commit e sem remoto configurado. A pasta pai conserva seu Git existente. A pasta `.git`, as saídas de build, os relatórios de teste e arquivos `.env` locais ficam fora do conteúdo preparado para envio.

- **Permissão da cliente.** A revisão dos arquivos do projeto encontrou materiais aguardando aprovação e nenhuma autorização documentada para publicar nome, marca, textos ou capturas. Obtenha a autorização antes de tornar qualquer versão identificável pública. Revise também a licença antes de escolher a visibilidade final do repositório.
- **Fluxos com Supabase.** A execução local deste relatório não tinha Docker nem instância de teste configurada. Login administrativo, recuperação por e-mail, upload, envio real de orçamento e moderação ponta a ponta exigem uma instância isolada de Supabase. Os testes SQL locais não substituem essa verificação.
- **Hospedagem.** A URL do Netlify informada anteriormente ainda retornava HTTP 404 na verificação de leitura desta revisão. O build local do Next.js passou. O empacotamento Windows do Netlify falhou na tentativa anterior. A configuração de build hospedado está disponível, e a execução do preview em Linux e a confirmação de cabeçalhos, origem e serviços permanecem pendentes.
- **Produção e dados reais.** Verifique a origem do IP usada pelo limitador, o escopo das chaves, a retenção, os backups e as políticas do ambiente antes de habilitar formulários públicos. Veja a [auditoria](AUDIT.md).
- **Publicação.** O envio ao GitHub, o deploy e a divulgação dependem da aprovação do desenvolvedor. Nenhuma ação de escrita remota foi executada nesta revisão.
