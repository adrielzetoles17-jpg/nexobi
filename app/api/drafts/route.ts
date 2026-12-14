import { NextResponse } from "next/server";
import { bearerToken, createUserClient } from "@/lib/server/supabase";

/**
 * Geração de rascunho de resposta com IA.
 *
 * POST /api/drafts  { conversation_id: string }
 * Autenticação: cabeçalho Authorization: Bearer <token de sessão Supabase>.
 * O cliente Supabase roda como o usuário, então a RLS garante que só
 * conversas do workspace dele são lidas e que o rascunho nasce no
 * workspace certo.
 *
 * Provedor de IA: OpenAI (Chat Completions), chave server-side em
 * OPENAI_API_KEY e modelo opcional em OPENAI_MODEL. Sem chave, a rota
 * responde 503 com code "ai_not_configured" e nada é gravado.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HISTORY_LIMIT = 20;
const EXAMPLES_LIMIT = 5;

interface ConversationRow {
  id: string;
  workspace_id: string;
  contact_id: string;
  channel: string;
  contact: { display_name: string; is_vip: boolean; notes: string | null } | null;
}

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export async function POST(request: Request) {
  const token = bearerToken(request);
  if (!token) {
    return errorResponse(401, "unauthorized", "Sessão não encontrada. Entre novamente.");
  }

  const supabase = createUserClient(token);
  if (!supabase) {
    return errorResponse(503, "supabase_not_configured", "Supabase não configurado no servidor.");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser(token);
  if (userError || !user) {
    return errorResponse(401, "unauthorized", "Sessão inválida ou expirada. Entre novamente.");
  }

  let conversationId: string | undefined;
  try {
    const body = (await request.json()) as { conversation_id?: unknown };
    if (typeof body.conversation_id === "string") conversationId = body.conversation_id;
  } catch {
    // corpo inválido cai na validação abaixo
  }
  if (!conversationId) {
    return errorResponse(400, "invalid_request", "Informe conversation_id.");
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return errorResponse(
      503,
      "ai_not_configured",
      "IA não configurada: defina OPENAI_API_KEY nas variáveis de ambiente do servidor.",
    );
  }
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  // Conversa (RLS limita ao workspace do usuário).
  const { data: conversationData, error: conversationError } = await supabase
    .from("conversations")
    .select(
      "id, workspace_id, contact_id, channel, contact:contacts!conversations_contact_workspace_fkey(display_name, is_vip, notes)",
    )
    .eq("id", conversationId)
    .maybeSingle();
  if (conversationError) {
    return errorResponse(500, "database_error", conversationError.message);
  }
  if (!conversationData) {
    return errorResponse(404, "conversation_not_found", "Conversa não encontrada neste workspace.");
  }
  const conversation = conversationData as unknown as ConversationRow;
  const workspaceId = conversation.workspace_id;

  // Contexto: histórico, perfil de estilo, exemplos e regra do contato.
  const [messagesResult, profileResult, examplesResult, ruleResult] = await Promise.all([
    supabase
      .from("messages")
      .select("direction, body, created_at")
      .eq("workspace_id", workspaceId)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LIMIT),
    supabase.from("style_profiles").select("*").eq("workspace_id", workspaceId).maybeSingle(),
    supabase
      .from("style_examples")
      .select("title, sample_text")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(EXAMPLES_LIMIT),
    supabase
      .from("contact_rules")
      .select("mode, require_approval")
      .eq("workspace_id", workspaceId)
      .eq("contact_id", conversation.contact_id)
      .maybeSingle(),
  ]);

  const history = [...(messagesResult.data ?? [])].reverse();
  if (history.length === 0) {
    return errorResponse(
      422,
      "empty_conversation",
      "Esta conversa ainda não tem mensagens para responder.",
    );
  }
  const lastInbound = [...history].reverse().find((m) => m.direction === "inbound");
  if (!lastInbound) {
    return errorResponse(
      422,
      "nothing_to_answer",
      "Não há mensagem recebida aguardando resposta nesta conversa.",
    );
  }

  const profile = profileResult.data;
  const contactName = conversation.contact?.display_name ?? "contato";
  const systemParts = [
    "Você escreve rascunhos de resposta em nome do dono da conta, em português brasileiro.",
    "Responda apenas com o texto da mensagem, sem aspas, sem explicações e sem assinatura inventada.",
    "Nunca invente compromissos, horários, preços ou fatos que não estejam no histórico.",
    `Você está respondendo a ${contactName}${conversation.contact?.is_vip ? " (contato VIP)" : ""}.`,
  ];
  if (profile) {
    systemParts.push(
      `Estilo do dono: tom ${profile.tone}, formalidade ${profile.formality}, respostas de tamanho ${profile.preferred_length}.`,
    );
    if (profile.preferred_phrases?.length) {
      systemParts.push(`Expressões que ele costuma usar: ${profile.preferred_phrases.join("; ")}.`);
    }
    if (profile.avoided_phrases?.length) {
      systemParts.push(`Expressões a evitar: ${profile.avoided_phrases.join("; ")}.`);
    }
  }
  if (conversation.contact?.notes) {
    systemParts.push(`Observações sobre o contato: ${conversation.contact.notes}`);
  }
  if (ruleResult.data) {
    systemParts.push(
      `Regra deste contato: modo ${ruleResult.data.mode}${ruleResult.data.require_approval ? ", aprovação sempre exigida" : ""}.`,
    );
  }
  const examples = examplesResult.data ?? [];
  if (examples.length > 0) {
    systemParts.push(
      "Exemplos de como o dono escreve:\n" +
        examples.map((e) => `- ${e.title}: ${e.sample_text}`).join("\n"),
    );
  }

  const chatMessages = [
    { role: "system", content: systemParts.join("\n") },
    ...history.map((m) => ({
      role: m.direction === "inbound" ? "user" : "assistant",
      content: m.body,
    })),
  ];

  let suggestedText: string;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages: chatMessages, temperature: 0.7 }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      return errorResponse(
        502,
        "ai_provider_error",
        `O provedor de IA recusou a solicitação (HTTP ${response.status}). ${detail.slice(0, 200)}`,
      );
    }
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    suggestedText = payload.choices?.[0]?.message?.content?.trim() ?? "";
    if (!suggestedText) {
      return errorResponse(502, "ai_empty_response", "A IA retornou um rascunho vazio.");
    }
  } catch {
    return errorResponse(502, "ai_provider_error", "Não foi possível falar com o provedor de IA.");
  }

  const { data: draft, error: insertError } = await supabase
    .from("reply_drafts")
    .insert({
      workspace_id: workspaceId,
      conversation_id: conversationId,
      source_context: lastInbound.body,
      suggested_text: suggestedText,
      status: "draft",
      model_label: model,
    })
    .select("*")
    .single();
  if (insertError) {
    return errorResponse(500, "database_error", insertError.message);
  }

  await supabase.from("audit_events").insert({
    workspace_id: workspaceId,
    actor_id: user.id,
    event_type: "draft.generated",
    entity_type: "reply_draft",
    entity_id: draft.id,
    details: { conversation_id: conversationId, model },
  });

  return NextResponse.json({ draft }, { status: 201 });
}
