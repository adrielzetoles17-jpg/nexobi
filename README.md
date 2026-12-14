# NexoBI

Assistente pessoal de comunicação com IA, começando em modo seguro de rascunhos.

## Requisitos
- Node.js 20+
- Projeto Supabase ativo
- URL do projeto e chave pública anon/publishable

## Configuração local
1. Instale dependências: `npm install`.
2. Copie `.env.example` para `.env.local`.
3. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` com os valores públicos do projeto Supabase.
4. Execute `npm run dev` e abra `http://localhost:3000`.

Nunca use a chave `service_role` no frontend. Ela concede privilégios administrativos e não deve ser exposta.

## Cadastro e dados
O cadastro usa Supabase Auth. Um trigger cria automaticamente um workspace e um perfil de estilo para cada nova conta. As tabelas do MVP têm RLS e políticas por workspace.

## Estado atual
- Interface inicial com dados demonstrativos.
- Autenticação Supabase no painel.
- Estrutura de banco para contatos, conversas, mensagens, perfil de estilo, exemplos, regras, rascunhos, aprovações, integrações e auditoria.
- Integração com canais e geração por IA ainda não ativadas.
- Nenhuma mensagem real é enviada.

Consulte `docs/PRODUCT_SPEC.md`, `docs/DATABASE_AUDIT.md` e `docs/ROADMAP.md`.
