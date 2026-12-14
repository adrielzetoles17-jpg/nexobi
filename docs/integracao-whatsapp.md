# Integração com WhatsApp Business Platform (Meta)

Estado atual: **código pronto, integração não conectada**. Nenhuma conta
Meta foi configurada ainda e nenhum evento real foi recebido. Este
documento é o passo a passo para conectar quando as credenciais existirem.

## O que já existe no código

- `GET /api/webhooks/whatsapp` — verificação do webhook
  (`hub.mode`/`hub.verify_token`/`hub.challenge`).
- `POST /api/webhooks/whatsapp` — recebe eventos de mensagens:
  - valida a assinatura `X-Hub-Signature-256` se `WHATSAPP_APP_SECRET`
    estiver definido;
  - resolve o workspace pela linha em `channel_integrations` com
    `provider = 'whatsapp_business'` e `secret_reference` igual ao
    `phone_number_id` do evento (identificador público do número);
  - cria/atualiza `contacts`, `conversations` e `messages` de forma
    idempotente (reentregas da Meta são ignoradas pelo unique de
    `messages(conversation_id, external_message_id)`);
  - registra `whatsapp.message_received` em `audit_events`.
- Sem `SUPABASE_SERVICE_ROLE_KEY` a rota responde 503 e nada é gravado.

O envio de respostas aprovadas ainda não está implementado: aprovar um
rascunho muda o status para `approved`, mas o disparo pela API da Meta
é a próxima etapa (exige token de acesso do número, ver abaixo).

## Variáveis de ambiente (servidor, Vercel → Settings → Environment Variables)

| Variável | O que é |
| --- | --- |
| `WHATSAPP_VERIFY_TOKEN` | Texto que você inventa; o mesmo valor vai no campo "Verify token" do webhook na Meta. |
| `WHATSAPP_APP_SECRET` | App Secret do aplicativo Meta (App Dashboard → Settings → Basic). |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave `service_role` do Supabase (Project Settings → API). Só no servidor, nunca no navegador nem no repositório. |
| `OPENAI_API_KEY` | Chave da OpenAI para gerar rascunhos (ver `app/api/drafts/route.ts`). |

## Passo a passo na Meta

1. Criar (ou usar) uma conta no **Meta for Developers** e um aplicativo
   do tipo **Business**.
2. Adicionar o produto **WhatsApp** ao aplicativo e vincular/criar uma
   conta do WhatsApp Business (WABA) com um número de telefone. Para
   testes, a Meta oferece um número de teste gratuito.
3. Anotar o **Phone number ID** do número (WhatsApp → API Setup).
4. No NexoBI, criar a linha de integração do workspace (hoje via SQL no
   painel do Supabase; tela de canais é etapa futura):

   ```sql
   insert into public.channel_integrations
     (workspace_id, provider, display_label, status, secret_reference)
   values
     ('<id-do-workspace>', 'whatsapp_business', 'WhatsApp principal',
      'connected', '<phone_number_id>');
   ```

5. Configurar o webhook no aplicativo Meta (WhatsApp → Configuration):
   - **Callback URL**: `https://nexobi-ten.vercel.app/api/webhooks/whatsapp`
   - **Verify token**: o mesmo valor de `WHATSAPP_VERIFY_TOKEN`.
   - Assinar o campo **messages**.
6. Enviar uma mensagem de teste para o número e conferir no NexoBI:
   o contato e a conversa aparecem em `/conversas`, e o evento fica em
   `audit_events`.

## Para vender como API/SaaS depois

Cada cliente terá o próprio workspace e a própria linha em
`channel_integrations` com o `phone_number_id` dele; o webhook já
resolve o tenant por esse identificador, sem misturar dados entre
workspaces. A migration
`supabase/migrations/20261214010000_api_keys_e_canal_externo.sql`
(documentada, ainda não aplicada) prepara `channel_integrations.external_account_id`
e a tabela `api_keys` (chave por workspace, guardada só como hash)
para a futura API pública. Billing fica para depois que houver clientes.
