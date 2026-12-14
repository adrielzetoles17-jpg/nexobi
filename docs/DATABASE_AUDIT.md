# Auditoria inicial — infraestrutura

Verificação em 13/12/2026.

## GitHub
- Repositório: adrielzetoles17-jpg/nexobi
- Branch padrão: main.
- Visibilidade observada: PUBLIC.
- A conexão GitHub usada nesta sessão não expõe ação para alterar a visibilidade. Não adicionar dados pessoais, conversas reais, tokens ou credenciais enquanto continuar público.

## Supabase
- Projeto NexoBI, região ca-central-1, PostgreSQL 17, estado ACTIVE_HEALTHY.
- Tabelas comerciais antigas: empresas, unidades, usuarios, clientes, categorias e produtos. Todas estavam vazias e com RLS habilitada.
- As tabelas comerciais foram preservadas.
- Novo domínio criado: workspaces, workspace_members, contacts, conversations, messages, style_profiles, style_examples, contact_rules, reply_drafts, approvals, channel_integrations e audit_events.
- Todas as tabelas novas têm RLS habilitada e políticas por workspace.
- Chaves estrangeiras compostas impedem referências entre workspaces diferentes.
- Cada novo cadastro Supabase Auth cria workspace e perfil de estilo automaticamente.
- A trilha audit_events permite leitura e inserção; não permite alteração ou exclusão via cliente.

## Funções e avisos
- get_my_empresa_id foi convertida para SECURITY INVOKER, respeitando as policies existentes.
- rls_auto_enable teve execução removida de PUBLIC, anon e authenticated; o gatilho de banco continua instalado.
- nexobi_can_access_workspace foi movida para schema privado e só é executável por authenticated.
- O advisor de segurança restante é INFO: public.clientes tem RLS sem policy. Isso nega acesso a todos os clientes via API, comportamento fechado e seguro; a tabela antiga foi mantida sem mudanças.

## Pendências
1. Tornar o repositório privado nas configurações do GitHub.
2. Configurar as variáveis públicas NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no ambiente de hospedagem.
3. Executar build e testes de ponta a ponta; o ambiente desta sessão não conseguiu acessar github.com para clonar e rodar o projeto.
4. Escolher hospedagem e validar custos.
5. Configurar integrações oficiais somente após o modo rascunho estar testado.

Nunca expor a chave service_role no navegador, no repositório ou em variáveis NEXT_PUBLIC.
