"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Star, Trash2, Zap } from "lucide-react";
import { SessionGate, type ReadyContext } from "@/components/SessionGate";
import {
  CHANNEL_LABELS,
  initials,
  RULE_MODE_DESCRIPTIONS,
  RULE_MODE_LABELS,
  type Contact,
  type ContactRule,
  type RuleMode,
} from "@/lib/types";

function Rules({ supabase, workspaceContext }: ReadyContext) {
  const workspaceId = workspaceContext.workspace.id;
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [rules, setRules] = useState<ContactRule[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyContactId, setBusyContactId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [contactsResult, rulesResult] = await Promise.all([
      supabase
        .from("contacts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("display_name", { ascending: true }),
      supabase.from("contact_rules").select("*").eq("workspace_id", workspaceId),
    ]);
    if (contactsResult.error) {
      setError(contactsResult.error.message);
      return;
    }
    if (rulesResult.error) {
      setError(rulesResult.error.message);
      return;
    }
    setContacts((contactsResult.data ?? []) as Contact[]);
    setRules((rulesResult.data ?? []) as ContactRule[]);
  }, [supabase, workspaceId]);

  useEffect(() => {
    void load();
  }, [load]);

  const ruleByContact = new Map(rules.map((rule) => [rule.contact_id, rule]));

  async function saveRule(contact: Contact, mode: RuleMode, requireApproval: boolean) {
    setBusyContactId(contact.id);
    setError("");
    setNotice("");
    const existing = ruleByContact.get(contact.id);
    const payload = {
      workspace_id: workspaceId,
      contact_id: contact.id,
      mode,
      require_approval: requireApproval,
      updated_at: new Date().toISOString(),
    };
    const { error: saveError } = existing
      ? await supabase.from("contact_rules").update(payload).eq("id", existing.id)
      : await supabase.from("contact_rules").insert(payload);
    setBusyContactId(null);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setNotice(`Regra de ${contact.display_name} atualizada.`);
    await load();
  }

  async function deleteRule(contact: Contact) {
    const existing = ruleByContact.get(contact.id);
    if (!existing) return;
    setBusyContactId(contact.id);
    setError("");
    const { error: deleteError } = await supabase
      .from("contact_rules")
      .delete()
      .eq("id", existing.id)
      .eq("workspace_id", workspaceId);
    setBusyContactId(null);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setNotice(`Regra de ${contact.display_name} removida. Vale o comportamento padrão: somente rascunho, com aprovação.`);
    await load();
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> REGRAS E AUTOMAÇÕES</div>
          <h1>Regras por contato</h1>
          <p className="subtitle">
            Defina como a IA se comporta com cada pessoa. Sem regra, o padrão é seguro:
            somente rascunho, sempre com a sua aprovação.
          </p>
        </div>
      </div>

      {error && <div className="error-box" role="alert">{error}</div>}
      {notice && <div className="notice"><div><strong>{notice}</strong></div></div>}
      {!contacts && !error && (
        <section className="panel"><div className="empty-state">Carregando contatos…</div></section>
      )}
      {contacts && contacts.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <Zap size={22} />
            <p>Nenhum contato ainda.</p>
            <p>Cadastre contatos para definir regras para cada um.</p>
            <Link href="/contatos" className="text-btn">
              Ir para contatos <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>
      )}

      {contacts && contacts.length > 0 && (
        <section className="panel">
          <div className="panel-heading">
            <div><h3>Contatos</h3><p>{contacts.length} contato(s) · {rules.length} regra(s) definida(s)</p></div>
          </div>
          <div className="activity-list">
            {contacts.map((contact) => {
              const rule = ruleByContact.get(contact.id);
              const mode: RuleMode = rule?.mode ?? "draft_only";
              const requireApproval = rule?.require_approval ?? true;
              const busy = busyContactId === contact.id;
              return (
                <div className="activity-row rule-row" key={contact.id}>
                  <div className="contact-avatar">{initials(contact.display_name)}</div>
                  <div className="activity-copy">
                    <strong>
                      {contact.display_name}
                      {contact.is_vip && (
                        <span className="badge vip"><Star size={11} /> VIP</span>
                      )}
                    </strong>
                    <p className="wrap-text">
                      {CHANNEL_LABELS[contact.channel]} · {RULE_MODE_DESCRIPTIONS[mode]}
                      {!rule && " (padrão, sem regra salva)"}
                    </p>
                  </div>
                  <div className="rule-controls">
                    <select
                      aria-label={`Modo para ${contact.display_name}`}
                      value={mode}
                      disabled={busy}
                      onChange={(e) =>
                        void saveRule(contact, e.target.value as RuleMode, requireApproval)
                      }
                    >
                      {(Object.keys(RULE_MODE_LABELS) as RuleMode[]).map((key) => (
                        <option key={key} value={key}>{RULE_MODE_LABELS[key]}</option>
                      ))}
                    </select>
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={requireApproval}
                        disabled={busy}
                        onChange={(e) => void saveRule(contact, mode, e.target.checked)}
                      />
                      Exigir aprovação
                    </label>
                    {rule && (
                      <button
                        className="help-btn danger-btn"
                        disabled={busy}
                        onClick={() => void deleteRule(contact)}
                        aria-label={`Remover regra de ${contact.display_name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

export default function RulesPage() {
  return (
    <SessionGate title="Regras e automações">
      {(ctx) => <Rules {...ctx} />}
    </SessionGate>
  );
}
