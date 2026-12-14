import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/server/supabase";

/**
 * Webhook do WhatsApp Business Platform (Meta).
 *
 * GET  — verificação de assinatura do webhook (hub.challenge), usando
 *        o token definido em WHATSAPP_VERIFY_TOKEN.
 * POST — recebe eventos de mensagens. Se WHATSAPP_APP_SECRET estiver
 *        definido, valida a assinatura X-Hub-Signature-256. Resolve o
 *        workspace pela linha em channel_integrations com
 *        provider = 'whatsapp_business' e secret_reference igual ao
 *        phone_number_id do evento (identificador público do número,
 *        não é segredo). Cria/atualiza contato, conversa e mensagem
 *        de forma idempotente (unique em messages por
 *        conversation_id + external_message_id) e registra o evento
 *        em audit_events.
 *
 * Sem SUPABASE_SERVICE_ROLE_KEY a rota responde 503: o webhook não tem
 * sessão de usuário, então precisa do cliente administrativo para
 * escrever respeitando o workspace resolvido. Passo a passo completo
 * em docs/integracao-whatsapp.md. Nada aqui finge conexão: sem as
 * variáveis e sem a linha de integração, nenhum evento é gravado.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;

  if (!expected) {
    return new NextResponse("WHATSAPP_VERIFY_TOKEN não configurado", { status: 503 });
  }
  if (mode === "subscribe" && token === expected && challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }
  return new NextResponse("Verificação recusada", { status: 403 });
}

function signatureIsValid(rawBody: string, header: string | null, secret: string): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const received = header.slice("sha256=".length);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

interface WhatsAppMessage {
  id?: string;
  from?: string;
  type?: string;
  text?: { body?: string };
  timestamp?: string;
}

interface WhatsAppValue {
  metadata?: { phone_number_id?: string; display_phone_number?: string };
  contacts?: { wa_id?: string; profile?: { name?: string } }[];
  messages?: WhatsAppMessage[];
  statuses?: unknown[];
}

export async function POST(request: Request) {
  const rawBody = await request.text();

  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (appSecret) {
    const signature = request.headers.get("x-hub-signature-256");
    if (!signatureIsValid(rawBody, signature, appSecret)) {
      return NextResponse.json({ error: "assinatura inválida" }, { status: 401 });
    }
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY não configurada no servidor" },
      { status: 503 },
    );
  }

  let payload: { entry?: { changes?: { value?: WhatsAppValue }[] }[] };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "corpo inválido" }, { status: 400 });
  }

  const values: WhatsAppValue[] = [];
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.value) values.push(change.value);
    }
  }

  let processed = 0;
  let ignored = 0;

  for (const value of values) {
    const phoneNumberId = value.metadata?.phone_number_id;
    const messages = value.messages ?? [];
    if (!phoneNumberId || messages.length === 0) {
      // Eventos de status de entrega etc.: reconhecidos, nada a gravar.
      ignored += 1;
      continue;
    }

    const { data: integration } = await supabase
      .from("channel_integrations")
      .select("id, workspace_id, status")
      .eq("provider", "whatsapp_business")
      .eq("secret_reference", phoneNumberId)
      .maybeSingle();
    if (!integration || integration.status === "disabled") {
      ignored += messages.length;
      continue;
    }
    const workspaceId = integration.workspace_id as string;

    const profileNameByWaId = new Map(
      (value.contacts ?? []).map((c) => [c.wa_id ?? "", c.profile?.name ?? ""]),
    );

    for (const message of messages) {
      const waId = message.from;
      if (!waId) {
        ignored += 1;
        continue;
      }
      const body =
        message.type === "text" && message.text?.body
          ? message.text.body
          : `[mensagem do tipo ${message.type ?? "desconhecido"} recebida pelo WhatsApp]`;

      // Contato: procura pelo identificador externo no workspace.
      let { data: contact } = await supabase
        .from("contacts")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("channel", "whatsapp_business")
        .eq("external_id", waId)
        .maybeSingle();
      if (!contact) {
        const { data: created, error } = await supabase
          .from("contacts")
          .insert({
            workspace_id: workspaceId,
            display_name: profileNameByWaId.get(waId) || waId,
            channel: "whatsapp_business",
            external_id: waId,
          })
          .select("id")
          .single();
        if (error || !created) {
          ignored += 1;
          continue;
        }
        contact = created;
      }

      // Conversa aberta do contato neste canal, ou uma nova.
      let { data: conversation } = await supabase
        .from("conversations")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("contact_id", contact.id)
        .eq("channel", "whatsapp_business")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!conversation) {
        const { data: created, error } = await supabase
          .from("conversations")
          .insert({
            workspace_id: workspaceId,
            contact_id: contact.id,
            channel: "whatsapp_business",
            status: "open",
          })
          .select("id")
          .single();
        if (error || !created) {
          ignored += 1;
          continue;
        }
        conversation = created;
      }

      const receivedAt = message.timestamp
        ? new Date(Number(message.timestamp) * 1000).toISOString()
        : new Date().toISOString();

      // Idempotente: reentregas da Meta colidem no unique e são ignoradas.
      const { error: messageError } = await supabase.from("messages").insert({
        workspace_id: workspaceId,
        conversation_id: conversation.id,
        direction: "inbound",
        body,
        external_message_id: message.id ?? null,
        created_at: receivedAt,
      });
      if (messageError) {
        ignored += 1;
        continue;
      }

      await supabase
        .from("conversations")
        .update({ last_message_at: receivedAt, updated_at: new Date().toISOString() })
        .eq("id", conversation.id)
        .eq("workspace_id", workspaceId);

      await supabase.from("audit_events").insert({
        workspace_id: workspaceId,
        actor_id: null,
        event_type: "whatsapp.message_received",
        entity_type: "conversation",
        entity_id: conversation.id,
        details: {
          phone_number_id: phoneNumberId,
          external_message_id: message.id ?? null,
          contact_id: contact.id,
        },
      });

      processed += 1;
    }
  }

  return NextResponse.json({ received: true, processed, ignored });
}
