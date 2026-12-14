# Auditoria inicial — infraestrutura

Verificação em 13/12/2026.

## GitHub
- Repositório: adrielzetoles17-jpg/nexobi
- Branch padrão: main
- Visibilidade observada: PUBLIC.
- O histórico de planejamento mencionava repositório privado, mas o estado atual consultado é público. Não adicionar conversas reais, dados pessoais, tokens ou credenciais.
- A integração disponível nesta sessão não oferece ação para alterar a visibilidade.

## Supabase
- Projeto NexoBI, região ca-central-1, PostgreSQL 17.
- Estado consultado: ACTIVE_HEALTHY.
- Tabelas em public: empresas, unidades, usuarios, clientes, categorias e produtos.
- As seis tabelas aparecem com RLS habilitada e zero linhas.
- O modelo atual é de gestão comercial/estoque, não de assistente de conversas.

## Ações seguras
- Preservar as tabelas existentes; não executar DROP ou TRUNCATE.
- Auditar policies RLS, grants e funções antes de armazenar dados reais.
- Criar migrations novas para workspaces, memberships, contacts, conversations, messages, style_profiles, style_examples, contact_policies, approval_requests, integrations e audit_events.
- Testar isolamento entre workspaces.
- Guardar tokens somente em armazenamento seguro, nunca no Git ou em tabelas acessíveis ao cliente.

## Pendências
1. Tornar o repositório privado nas configurações do GitHub, se essa continuar sendo a intenção.
2. Auditar policies e permissões.
3. Escolher hospedagem após validar execução contínua e custos.
4. Configurar integrações oficiais somente após o modo rascunho ser testado.
