# Segurança e privacidade

- O servidor verifica usuário válido e vínculo de administrador. RLS protege os dados mesmo para clientes que chamem o Data API diretamente. O controle de papel usa tabela restrita.
- A chave privilegiada fica no servidor. Use-a apenas para captação, limitação, cancelamento de newsletter e entrega de mídia autorizada. Guarde-a em `.env.local` ou no gerenciador de segredos.
- Server Actions usam validação de origem do Next.js. Zod valida campos e os filtros públicos restringem a sintaxe de busca. Texto rico passa por sanitização na gravação e leitura.
- Os cabeçalhos incluem CSP, proteção contra enquadramento e MIME sniffing. A CSP mantém scripts inline para hidratação de páginas estáticas. Antes de produção, avalie CSP com nonce ou hashes no ambiente escolhido.
- Captação e autenticação usam limites por janela, com hash HMAC de IP. Configure o proxy de produção para substituir `X-Forwarded-For` na entrada. As cinco tentativas por dez minutos são um padrão inicial por canal e endereço.
- Arquivos de mídia ficam em bucket privado. O servidor confere MIME, tamanho e limite de pixels e recodifica as imagens em WebP. Use arquivos próprios e vincule uploads somente a conteúdo autorizado.
- As operações administrativas registram ator, tabela, registro, operação e horário. A auditoria evita duplicar o conteúdo das mensagens.
- A interface permite excluir mensagens, orçamentos, comentários e inscrições. O prazo configurável é de referência e deve orientar a rotina de revisão e exclusão. Uma política automática de expurgo e limpeza de objetos órfãos depende de revisão de retenção e backups.
- Vídeos de YouTube são carregados mediante clique após indicação do provedor. Ferramentas de rastreamento e publicidade estão desativadas. Um gerenciador de preferências mais amplo depende das futuras integrações.
- Em caso de incidente, revogue credenciais ou sessões envolvidas no Auth, confirme as permissões e examine os registros de auditoria. Preserve o banco e os logs para investigação autorizada.
