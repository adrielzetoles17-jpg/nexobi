"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Star } from "lucide-react";
import { SessionGate, type ReadyContext } from "@/components/SessionGate";
import {
  CHANNEL_LABELS,
  CONVERSATION_STATUS_LABELS,
  formatDateTime,
  initials,
  type ConversationWithContact,
  type Message,
} from "@/lib/types";

function Conversations({ supabase, workspaceContext }: ReadyContext) {
  const workspaceId = workspaceContext.workspace.id;
  const [conversations, setConversations] = useState<ConversationWithContact[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [error, setError] = useState("");
  const [messagesError, setMessagesError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error: loadError } = await supabase
        .from("conversations")
        .select("*, contact:contacts!conversations_contact_workspace_fkey(display_name, is_vip)")
        .eq("workspace_id", workspaceId)
        .order("last_message_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (loadError) {
        setError(loadError.message);
        return;
      }
      const list = (data ?? []) as ConversationWithContact[];
      setConversations(list);
      if (list.length > 0) setSelectedId(list[0].id);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [supabase, workspaceId]);

  useEffect(() => {
    if (!selectedId) {
      setMessages(null);
      return;
    }
    let cancelled = false;
    setMessages(null);
    setMessagesError("");
    async function loadMessages() {
      const { data, error: loadError } = await supabase
        .from("messages")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("conversation_id", selectedId)
        .order("created_at", { ascending: true });
      if (cancelled) return;
      if (loadError) {
        setMessagesError(loadError.message);
        return;
      }
      setMessages(data as Message[]);
    }
    void loadMessages();
    return () => {
      cancelled = true;
    };
  }, [supabase, workspaceId, selectedId]);

  const selected = conversations?.find((c) => c.id === selectedId) ?? null;

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> CONVERSAS</div>
          <h1>Suas conversas</h1>
          <p className="subtitle">Histórico registrado neste workspace, somente leitura por enquanto.</p>
        </div>
      </div>

      {error && <div className="error-box" role="alert">Erro ao carregar conversas: {error}</div>}
      {!conversations && !error && (
        <section className="panel"><div className="empty-state">Carregando conversas…</div></section>
      )}
      {conversations && conversations.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <MessageCircle size={22} />
            <p>Nenhuma conversa ainda.</p>
            <p>Quando um canal for conectado ou uma conversa for registrada, ela aparece aqui.</p>
            <Link href="/contatos" className="text-btn">
              Organizar contatos <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>
      )}

      {conversations && conversations.length > 0 && (
        <div className="conv-layout">
          <section className="panel conv-list-panel">
            <div className="panel-heading">
              <div><h3>Conversas</h3><p>{conversations.length} conversa(s)</p></div>
            </div>
            <div className="conv-list">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  className={`conv-item${conversation.id === selectedId ? " active" : ""}`}
                  onClick={() => setSelectedId(conversation.id)}
                >
                  <div className="contact-avatar">
                    {initials(conversation.contact?.display_name ?? "?")}
                  </div>
                  <div className="activity-copy">
                    <strong>
                      {conversation.contact?.display_name ?? "Contato removido"}
                      {conversation.contact?.is_vip && (
                        <span className="badge vip"><Star size={11} /> VIP</span>
                      )}
                    </strong>
                    <p>
                      {CHANNEL_LABELS[conversation.channel]} ·{" "}
                      {CONVERSATION_STATUS_LABELS[conversation.status]}
                    </p>
                    <span>{formatDateTime(conversation.last_message_at ?? conversation.created_at)}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>{selected?.contact?.display_name ?? "Conversa"}</h3>
                <p>
                  {selected
                    ? `${CHANNEL_LABELS[selected.channel]} · ${CONVERSATION_STATUS_LABELS[selected.status]}`
                    : "Selecione uma conversa"}
                </p>
              </div>
            </div>
            {messagesError && (
              <div className="error-box" role="alert">Erro ao carregar mensagens: {messagesError}</div>
            )}
            {!messages && !messagesError && <div className="empty-state">Carregando mensagens…</div>}
            {messages && messages.length === 0 && (
              <div className="empty-state">
                <p>Nenhuma mensagem registrada nesta conversa ainda.</p>
              </div>
            )}
            {messages && messages.length > 0 && (
              <div className="msg-list">
                {messages.map((message) => (
                  <div key={message.id} className={`msg ${message.direction}`}>
                    <p>{message.body}</p>
                    <span className="msg-meta">
                      {message.direction === "inbound" ? "Recebida" : "Enviada"} ·{" "}
                      {formatDateTime(message.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default function ConversationsPage() {
  return (
    <SessionGate title="Conversas">
      {(ctx) => <Conversations {...ctx} />}
    </SessionGate>
  );
}
