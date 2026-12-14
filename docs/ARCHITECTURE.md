# Arquitetura técnica — NexoBI

## Componentes propostos
- `apps/web`: painel web Next.js, React e TypeScript.
- `apps/api`: API Node.js para regras, webhooks, IA e integrações.
- `packages/shared`: tipos e schemas compartilhados.
- Supabase: PostgreSQL gerenciado e autenticação.
- Provedor de IA: classificação e geração de rascunhos; nunca autoriza envios.
- WhatsApp Business Platform: integração oficial da Meta, sujeita a configuração e aprovação da conta.

## Fluxo de mensagem recebida
1. Webhook recebido e assinatura validada.
2. Conta conectada identificada.
3. Evento persistido com identificador externo único (idempotência).
4. Motor determinístico verifica pausa, regra do contato e sensibilidade.
5. IA recebe somente o contexto necessário e autorizado.
6. Resultado vira sugestão ou aprovação pendente.
7. Envio ocorre somente após aprovação humana ou regra explícita de automação de baixo risco.
8. Resultado e decisão são registrados para auditoria.

## Segurança
- Segredos em secret manager/variáveis de ambiente; nunca no Git.
- RLS habilitada em todas as tabelas expostas.
- Políticas por workspace e usuário, não apenas checagem de login.
- Chave service role nunca no navegador nem em variável `NEXT_PUBLIC_`.
- Verificação de assinatura dos webhooks e idempotência.
- Logs sem conteúdo integral das mensagens por padrão.
- Limites de taxa, tentativas controladas e proteção contra duplicidade.

## Stack candidata
Next.js, Node.js/Fastify, TypeScript, Supabase PostgreSQL/Auth, Zod e Vitest. Hospedagem e processamento assíncrono serão decididos após validar custo, webhooks e requisitos operacionais.

## Decisões pendentes
Provedor/modelo de IA, hospedagem, fila, estratégia Meta (número dedicado ou coexistência se elegível), retenção e exclusão de dados.

## Regra central
A IA interpreta e sugere. O motor de políticas decide. Nenhuma saída do modelo pode contornar as regras de aprovação.