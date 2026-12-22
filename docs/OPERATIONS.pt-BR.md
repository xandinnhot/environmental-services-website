# Operação local

Execute os comandos na pasta com `package.json`. Use Node.js 24 e npm.

```powershell
npm ci
if (-not (Test-Path -LiteralPath '.env.local')) {
  Copy-Item -LiteralPath '.env.example' -Destination '.env.local'
}
npm run dev
```

Crie `.env.local` a partir do exemplo apenas se o arquivo ainda não existir. Se a porta 3000 estiver ocupada, use `npm run dev -- --port 3001` e ajuste `SITE_URL`, o redirecionamento permitido pelo Supabase e `PLAYWRIGHT_BASE_URL`.

## Supabase, autenticação e armazenamento

1. Use uma instância de desenvolvimento isolada em uma máquina com Docker. Confirme que as portas de `supabase/config.jsonc` estão livres e restrinja a exposição à rede. Execute `npx supabase@3.5.0 start` nesta pasta.
2. Confira `npx supabase@3.5.0 migration list --local` e aplique migrations pendentes com `npx supabase@3.5.0 migration up --local`. A migration inicial cria o catálogo, três rascunhos e o bucket privado `editorial`.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` e `RATE_LIMIT_SECRET` em `.env.local`. A chave privilegiada é exclusiva do servidor. Gere um segredo aleatório para o limitador com `node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"`. Reinicie o Next.js.
4. Em **Authentication → Users** no Studio, crie uma conta exclusiva de teste. No SQL Editor da mesma instância, atribua o papel com o UUID retornado.

   ```sql
   insert into public.roles (user_id, role)
   values ('UUID_DA_CONTA_CRIADA', 'admin');
   ```

5. Desabilite cadastro público e login anônimo. Inclua o endereço exato de `/admin/auth` na lista de redirecionamentos permitidos pelo Auth. A recuperação local pode ser conferida no Mailpit da instância (porta padrão 54324).
6. Para notificações externas, configure `SMTP_*`, `MAIL_FROM` e `MAIL_TO`. Essa integração é opcional e independente do Supabase Auth. As mensagens administrativas por e-mail têm texto genérico. A solicitação é armazenada antes da tentativa de notificação.

## Testes autenticados e novas capturas

Para o teste Playwright autenticado, mantenha comentários habilitados e forneça `RUN_SUPABASE_E2E=1`, `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`, `TEST_ADMIN_EMAIL` e `TEST_ADMIN_PASSWORD` no processo de teste. Use dados sintéticos e uma instância descartável. A suíte deixa registros disponíveis para inspeção nessa instância.

Para capturar o material de portfólio, execute `npm run build` e `npm run start`. Em outro terminal, execute `node scripts/capture-portfolio.mjs`. Use `PLAYWRIGHT_BASE_URL` para indicar outra porta em loopback. A saída fica em `artifacts/portfolio`. A reprodução das capturas deve usar o catálogo local sem credenciais nem dados reais.

A preparação de hospedagem e as condições de publicação ficam no [roteiro de release](RELEASE.md).
