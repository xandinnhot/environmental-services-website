# Arquitetura

| Camada       | Implementação                                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Apresentação | Next.js App Router, React Server Components, Tailwind, CSS, Lucide e tipografia local                                             |
| Interação    | Client Components para navegação responsiva, editor TipTap, galeria e formulários                                                 |
| Aplicação    | Server Actions validadas com Zod para autenticação, captação e gestão de conteúdo                                                 |
| Persistência | PostgreSQL via Supabase. Cliente público com chave publishable, cliente administrativo por sessão e escritor restrito ao servidor |
| Autorização  | Papéis vinculados a `auth.users`, verificação do usuário no servidor, RLS por operação e bucket privado                           |
| Arquivos     | Reprocessamento com Sharp, Storage privado e `GET /media/[id]` com verificação de publicação ou sessão administrativa             |
| E-mail       | SMTP opcional. Recuperação de senha usa o Auth do Supabase                                                                        |
| Qualidade    | TypeScript strict, ESLint, Prettier, Vitest, PGlite e Playwright                                                                  |

`src/app/(publico)` agrupa páginas públicas, `src/app/admin` reúne autenticação e painel, `src/components` contém componentes, `src/lib` reúne conteúdo, validação, SEO, DB e ações, `supabase/migrations` define o schema e `tests` contém as suítes.

### Fluxos

- **Contato e orçamento.** A ação valida o formulário, consulta o limite transacional e grava o envio. O painel usa a sessão da administradora para consultar ou alterar o status.
- **Publicação.** O painel salva texto rico sanitizado e publica quando a administradora escolhe o status correspondente. O cliente público usa RLS e filtra conteúdos futuros. Os caminhos públicos são revalidados nas mutações.
- **Upload.** A ação confere tamanho, assinatura lida pelo decodificador e MIME, descarta metadados com recodificação e registra a referência. A rota de leitura exige vínculo com conteúdo público ou sessão administrativa.
- **Comentários.** O envio cria um registro pendente. O site consulta apenas os aprovados de artigos publicados enquanto o recurso estiver habilitado.
- **Newsletter.** Inscrição voluntária e cancelamento mediante token aleatório, armazenado em hash. O formulário é desativado na configuração inicial. Disparo editorial em lote depende de integração futura.
- **Portfólio.** Projetos com status de publicação, capa, texto formatado, tipo de serviço, localização, data e galeria própria. A galeria institucional também possui publicação independente.
- **Capacidade futura.** Flags reservam a configuração de contas, membros, comércio, pagamentos, anúncios, idiomas, integrações e monetização. Apenas comentários e inscrição na newsletter têm ações públicas implementadas.
