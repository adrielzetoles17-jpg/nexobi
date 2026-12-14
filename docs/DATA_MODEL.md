# Modelo de dados inicial — NexoBI

Todas as entidades de negócio pertencem a um `workspace_id`, permitindo isolamento entre contas.

- `profiles`: perfil vinculado a `auth.users`.
- `workspaces`: espaço de trabalho e proprietário.
- `workspace_members`: usuários, workspaces e papéis.
- `channel_accounts`: conexão do canal, provedor, identificador externo, status e referência segura ao segredo.
- `contacts`: identificador externo, nome, telefone, classificação VIP e modo de automação.
- `conversations`: canal, contato, status, pausa e data da última mensagem.
- `messages`: conversa, identificador externo único, direção, conteúdo, tipo e timestamps.
- `contact_rules`: modo de atendimento, limites e condições por contato.
- `reply_drafts`: texto gerado, estado, versão e motivo de encaminhamento.
- `approvals`: aprovador, decisão, comentário e timestamps.
- `automation_events`: trilha de auditoria de decisões, webhooks e envios.

## Regras
- UUIDs como chaves primárias.
- Chaves estrangeiras compostas ou políticas RLS garantem que relações não atravessem workspaces.
- Índices em `workspace_id`, `conversation_id`, `contact_id`, `created_at` e identificadores externos.
- Unicidade de `(channel_account_id, external_message_id)` para idempotência.
- RLS em todas as tabelas expostas; políticas específicas para SELECT/INSERT/UPDATE/DELETE.
- Nenhum token de canal em texto puro; armazenar apenas referência a segredo protegido.

O esquema SQL será aplicado somente após confirmar o projeto Supabase ativo e revisar as políticas de acesso.