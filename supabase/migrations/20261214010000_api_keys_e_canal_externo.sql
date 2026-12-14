-- Preparação para API pública / SaaS (documentada, AINDA NÃO APLICADA).
--
-- 1) channel_integrations.external_account_id: identificador externo da
--    conta do canal (ex.: phone_number_id do WhatsApp). Hoje o webhook
--    usa secret_reference para isso; esta coluna separa o identificador
--    público de qualquer referência a segredo.
-- 2) api_keys: chaves de API por workspace para a futura API pública.
--    Guardar somente o hash SHA-256 da chave; a chave em texto puro é
--    mostrada uma única vez ao cliente. RLS por workspace como nas
--    demais tabelas do domínio de conversas.

alter table public.channel_integrations
  add column if not exists external_account_id text;

create unique index if not exists channel_integrations_provider_external_account_idx
  on public.channel_integrations (provider, external_account_id)
  where external_account_id is not null;

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  scopes text[] not null default '{}',
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.api_keys enable row level security;

create policy api_keys_workspace_access on public.api_keys
  for all
  using (private.nexobi_can_access_workspace(workspace_id))
  with check (private.nexobi_can_access_workspace(workspace_id));
