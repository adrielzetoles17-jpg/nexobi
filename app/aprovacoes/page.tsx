"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Inbox, Pencil, Star, X } from "lucide-react";
import { SessionGate, type ReadyContext } from "@/components/SessionGate";
import {
  CHANNEL_LABELS,
  formatDateTime,
  initials,
  type ReplyDraftWithConversation,
} from "@/lib/types";

function Approvals({ supabase, session, workspaceContext }: ReadyContext) {
  const workspaceId = workspaceContext.workspace.id;
  const [drafts, setDrafts] = useState<ReplyDraftWithConversation[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedText, setEditedText] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: loadError } = await supabase
      .from("reply_drafts")
      .select(
        "*, conversation:conversations!reply_drafts_conversation_workspace_fkey(id, channel, contact:contacts!conversations_contact_workspace_fkey(display_name, is_vip))",
      )
      .eq("workspace_id", workspaceId)
      .eq("status", "draft")
      .order("created_at", { ascending: true });
    if (loadError) {
      setError(loadError.message);
      return;
    }
    setDrafts((data ?? []) as unknown as ReplyDraftWithConversation[]);
  }, [supabase, workspaceId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(draft: ReplyDraftWithConversation, decision: "approved" | "rejected") {
    const finalText =
      decision === "approved" && editingId === draft.id ? editedText.trim() : draft.suggested_text;
    if (decision === "approved" && !finalText) {
      setError("O texto aprovado não pode ficar vazio.");
      return;
    }
    setBusyId(draft.id);
    setError("");
    setNotice("");
    try {
      const { error: draftError } = await supabase
        .from("reply_drafts")
        .update({
          status: decision,
          suggested_text: finalText,
          updated_at: new Date().toISOString(),
        })
        .eq("id", draft.id)
        .eq("workspace_id", workspaceId)
        .eq("status", "draft");
      if (draftError) throw new Error(draftError.message);

      const { error: approvalError } = await supabase.from("approvals").insert({
        workspace_id: workspaceId,
        draft_id: draft.id,
        reviewer_id: session.user.id,
        decision,
        decided_at: new Date().toISOString(),
      });
      if (approvalError) throw new Error(approvalError.message);

      await supabase.from("audit_events").insert({
        workspace_id: workspaceId,
        actor_id: session.user.id,
        event_type: decision === "approved" ? "draft.approved" : "draft.rejected",
        entity_type: "reply_draft",
        entity_id: draft.id,
        details: { conversation_id: draft.conversation_id, edited: finalText !== draft.suggested_text },
      });

      setEditingId(null);
      setNotice(
        decision === "approved"
          ? "Rascunho aprovado. O envio pelo canal acontece quando a integração estiver conectada."
          : "Rascunho rejeitado.",
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível registrar a decisão.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> APROVAÇÕES</div>
          <h1>Rascunhos aguardando revisão</h1>
          <p className="subtitle">
            Nada é enviado sem a sua aprovação. Edite o texto se quiser antes de aprovar.
          </p>
        </div>
      </div>

      {error && <div className="error-box" role="alert">{error}</div>}
      {notice && <div className="notice"><div><strong>{notice}</strong></div></div>}
      {!drafts && !error && (
        <section className="panel"><div className="empty-state">Carregando rascunhos…</div></section>
      )}
      {drafts && drafts.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <Inbox size={22} />
            <p>Nenhum rascunho aguardando revisão.</p>
            <p>Gere um rascunho a partir de uma conversa para ele aparecer aqui.</p>
            <Link href="/conversas" className="text-btn">
              Ir para conversas <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>
      )}

      {drafts && drafts.length > 0 && (
        <div className="draft-list">
          {drafts.map((draft) => {
            const contact = draft.conversation?.contact;
            const editing = editingId === draft.id;
            const busy = busyId === draft.id;
            return (
              <section className="panel draft-card" key={draft.id}>
                <div className="panel-heading">
                  <div className="draft-who">
                    <div className="contact-avatar">{initials(contact?.display_name ?? "?")}</div>
                    <div>
                      <h3>
                        {contact?.display_name ?? "Contato removido"}
                        {contact?.is_vip && (
                          <span className="badge vip"><Star size={11} /> VIP</span>
                        )}
                      </h3>
                      <p>
                        {draft.conversation ? CHANNEL_LABELS[draft.conversation.channel] : "—"} ·{" "}
                        {formatDateTime(draft.created_at)}
                        {draft.model_label ? ` · modelo ${draft.model_label}` : ""}
                      </p>
                    </div>
                  </div>
                </div>

                {draft.source_context && (
                  <div className="draft-block">
                    <span className="draft-label">Mensagem recebida</span>
                    <div className="msg inbound"><p>{draft.source_context}</p></div>
                  </div>
                )}

                <div className="draft-block">
                  <span className="draft-label">Rascunho sugerido</span>
                  {editing ? (
                    <textarea
                      className="draft-editor"
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      rows={4}
                      autoFocus
                    />
                  ) : (
                    <div className="msg outbound"><p>{draft.suggested_text}</p></div>
                  )}
                </div>

                <div className="draft-actions">
                  {editing ? (
                    <button
                      className="help-btn"
                      disabled={busy}
                      onClick={() => setEditingId(null)}
                    >
                      Cancelar edição
                    </button>
                  ) : (
                    <button
                      className="help-btn"
                      disabled={busy}
                      onClick={() => {
                        setEditingId(draft.id);
                        setEditedText(draft.suggested_text);
                      }}
                    >
                      <Pencil size={14} /> Editar
                    </button>
                  )}
                  <button
                    className="help-btn danger-btn"
                    disabled={busy}
                    onClick={() => void decide(draft, "rejected")}
                  >
                    <X size={14} /> Rejeitar
                  </button>
                  <button
                    className="primary-btn"
                    disabled={busy}
                    onClick={() => void decide(draft, "approved")}
                  >
                    <Check size={15} /> {editing ? "Aprovar texto editado" : "Aprovar"}
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function ApprovalsPage() {
  return (
    <SessionGate title="Aprovações">
      {(ctx) => <Approvals {...ctx} />}
    </SessionGate>
  );
}
