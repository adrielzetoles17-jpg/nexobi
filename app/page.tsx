"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight, Bot, Clock3, MessageCircle, Plus, ShieldCheck, Sparkles, Users,
} from "lucide-react";
import { SessionGate, type ReadyContext } from "@/components/SessionGate";
import {
  CONVERSATION_STATUS_LABELS,
  formatDateTime,
  initials,
  type ConversationWithContact,
} from "@/lib/types";

interface OverviewData {
  conversations: number;
  contacts: number;
  drafts: number;
  messages: number;
  recent: ConversationWithContact[];
}

function Overview({ supabase, workspaceContext }: ReadyContext) {
  const workspaceId = workspaceContext.workspace.id;
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const count = (table: string) =>
        supabase
          .from(table)
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId);
      const [conversations, contacts, drafts, messages, recent] = await Promise.all([
        count("conversations"),
        count("contacts"),
        supabase
          .from("reply_drafts")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId)
          .eq("status", "draft"),
        count("messages"),
        supabase
          .from("conversations")
          .select("*, contact:contacts!conversations_contact_workspace_fkey(display_name, is_vip)")
          .eq("workspace_id", workspaceId)
          .order("last_message_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(5),
      ]);
      if (cancelled) return;
      const firstError =
        conversations.error ?? contacts.error ?? drafts.error ?? messages.error ?? recent.error;
      if (firstError) {
        setError(firstError.message);
        return;
      }
      setData({
        conversations: conversations.count ?? 0,
        contacts: contacts.count ?? 0,
        drafts: drafts.count ?? 0,
        messages: messages.count ?? 0,
        recent: (recent.data ?? []) as ConversationWithContact[],
      });
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [supabase, workspaceId]);

  const stat = (value: number | undefined) => (data ? String(value ?? 0) : "—");

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> {workspaceContext.workspace.name.toUpperCase()}</div>
          <h1>Bom te ver.</h1>
          <p className="subtitle">Seu centro de comunicação inteligente começa aqui.</p>
        </div>
        <Link href="/contatos" className="primary-btn"><Plus size={17} /> Novo contato</Link>
      </div>

      <div className="notice">
        <div className="notice-icon"><ShieldCheck size={19} /></div>
        <div>
          <strong>Modo seguro ativado</strong>
          <p>Nenhuma mensagem real é enviada automaticamente. O NexoBI trabalha com rascunhos para sua revisão.</p>
        </div>
        <span className="notice-pill">Somente rascunhos</span>
      </div>

      {error && <div className="error-box" role="alert">Erro ao carregar seus dados: {error}</div>}

      <div className="section-heading">
        <div><h2>Visão geral</h2><p>Números reais do seu workspace.</p></div>
      </div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-top"><span>Conversas</span><span className="stat-icon violet"><MessageCircle size={18} /></span></div><div className="stat-value">{stat(data?.conversations)}</div><div className="stat-foot">No seu espaço de trabalho</div></div>
        <div className="stat-card"><div className="stat-top"><span>Contatos</span><span className="stat-icon green"><Users size={18} /></span></div><div className="stat-value">{stat(data?.contacts)}</div><div className="stat-foot">Cadastrados por você</div></div>
        <div className="stat-card"><div className="stat-top"><span>Rascunhos para revisão</span><span className="stat-icon amber"><Clock3 size={18} /></span></div><div className="stat-value">{stat(data?.drafts)}</div><div className="stat-foot">Aguardando sua aprovação</div></div>
        <div className="stat-card"><div className="stat-top"><span>Mensagens</span><span className="stat-icon blue"><Bot size={18} /></span></div><div className="stat-value">{stat(data?.messages)}</div><div className="stat-foot">Registradas nas conversas</div></div>
      </div>

      <div className="dashboard-grid">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div><h3>Conversas recentes</h3><p>As últimas conversas do seu workspace.</p></div>
            <Link href="/conversas" className="text-btn">Ver tudo <ArrowUpRight size={15} /></Link>
          </div>
          {!data && !error && <div className="empty-state">Carregando conversas…</div>}
          {data && data.recent.length === 0 && (
            <div className="empty-state">
              <p>Nenhuma conversa ainda.</p>
              <p>Cadastre um contato para começar a organizar sua comunicação.</p>
              <Link href="/contatos" className="text-btn">Cadastrar contato <ArrowUpRight size={15} /></Link>
            </div>
          )}
          {data && data.recent.length > 0 && (
            <div className="activity-list">
              {data.recent.map((conversation) => (
                <div className="activity-row" key={conversation.id}>
                  <div className="contact-avatar">{initials(conversation.contact?.display_name ?? "?")}</div>
                  <div className="activity-copy">
                    <strong>{conversation.contact?.display_name ?? "Contato removido"}</strong>
                    <p>{CONVERSATION_STATUS_LABELS[conversation.status]}</p>
                    <span>{formatDateTime(conversation.last_message_at ?? conversation.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/conversas" className="panel-link">Abrir central de conversas <ArrowUpRight size={15} /></Link>
        </div>

        <div className="right-column">
          <div className="ai-card">
            <div className="ai-orb"><Sparkles size={21} /></div>
            <div className="ai-kicker">INTELIGÊNCIA PESSOAL</div>
            <h3>Seu jeito de conversar.<br />Sua identidade.</h3>
            <p>A configuração do seu estilo de escrita chega em breve.</p>
            <button className="ai-btn" disabled>Em breve</button>
          </div>
          <div className="panel quick-panel">
            <div className="panel-heading"><div><h3>Comece por aqui</h3><p>Prepare seu assistente.</p></div></div>
            <Link href="/contatos" className="quick-item">
              <div className="quick-icon"><Users size={17} /></div>
              <div><strong>Organize seus contatos</strong><small>Cadastre quem você atende.</small></div>
              <ArrowUpRight size={15} />
            </Link>
            <Link href="/conversas" className="quick-item">
              <div className="quick-icon"><MessageCircle size={17} /></div>
              <div><strong>Veja suas conversas</strong><small>Acompanhe o histórico por contato.</small></div>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Home() {
  return (
    <SessionGate title="Visão geral">
      {(ctx) => <Overview {...ctx} />}
    </SessionGate>
  );
}
