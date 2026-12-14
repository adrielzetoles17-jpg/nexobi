"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Star, Users } from "lucide-react";
import { SessionGate, type ReadyContext } from "@/components/SessionGate";
import { ImportContacts } from "@/components/ImportContacts";
import {
  CHANNEL_LABELS,
  formatDateTime,
  initials,
  type Channel,
  type Contact,
} from "@/lib/types";

function Contacts({ supabase, workspaceContext }: ReadyContext) {
  const workspaceId = workspaceContext.workspace.id;
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    display_name: "",
    channel: "manual" as Channel,
    external_id: "",
    is_vip: false,
    notes: "",
  });

  const load = useCallback(async () => {
    const { data, error: loadError } = await supabase
      .from("contacts")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("display_name", { ascending: true });
    if (loadError) {
      setError(loadError.message);
      return;
    }
    setError("");
    setContacts(data as Contact[]);
  }, [supabase, workspaceId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function createContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    const { error: insertError } = await supabase.from("contacts").insert({
      workspace_id: workspaceId,
      display_name: form.display_name.trim(),
      channel: form.channel,
      external_id: form.external_id.trim() || null,
      is_vip: form.is_vip,
      notes: form.notes.trim() || null,
    });
    setSaving(false);
    if (insertError) {
      setFormError(insertError.message);
      return;
    }
    setForm({ display_name: "", channel: "manual", external_id: "", is_vip: false, notes: "" });
    await load();
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> CONTATOS</div>
          <h1>Seus contatos</h1>
          <p className="subtitle">Pessoas que o seu assistente acompanha neste workspace.</p>
        </div>
      </div>

      {error && <div className="error-box" role="alert">Erro ao carregar contatos: {error}</div>}

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Contatos cadastrados</h3>
              <p>{contacts ? `${contacts.length} contato(s) neste workspace.` : "Carregando…"}</p>
            </div>
          </div>
          {!contacts && !error && <div className="empty-state">Carregando contatos…</div>}
          {contacts && contacts.length === 0 && (
            <div className="empty-state">
              <Users size={22} />
              <p>Nenhum contato ainda.</p>
              <p>Cadastre o primeiro usando o formulário ao lado.</p>
            </div>
          )}
          {contacts && contacts.length > 0 && (
            <div className="activity-list">
              {contacts.map((contact) => (
                <div className="activity-row" key={contact.id}>
                  <div className="contact-avatar">{initials(contact.display_name)}</div>
                  <div className="activity-copy">
                    <strong>
                      {contact.display_name}
                      {contact.is_vip && (
                        <span className="badge vip"><Star size={11} /> VIP</span>
                      )}
                    </strong>
                    <p>
                      {CHANNEL_LABELS[contact.channel]}
                      {contact.external_id ? ` · ${contact.external_id}` : ""}
                    </p>
                    {contact.notes && <p>{contact.notes}</p>}
                    <span>Cadastrado em {formatDateTime(contact.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="side-stack">
        <section className="panel">
          <div className="panel-heading">
            <div><h3>Novo contato</h3><p>Preencha os dados básicos.</p></div>
          </div>
          <form className="panel-form" onSubmit={createContact}>
            <label>
              Nome
              <input
                required
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                placeholder="Nome do contato"
              />
            </label>
            <label>
              Canal
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value as Channel })}
              >
                <option value="manual">Manual</option>
                <option value="whatsapp_business">WhatsApp Business</option>
                <option value="email">E-mail</option>
              </select>
            </label>
            <label>
              Telefone ou identificador externo (opcional)
              <input
                value={form.external_id}
                onChange={(e) => setForm({ ...form, external_id: e.target.value })}
                placeholder="Ex.: +55 69 99999-0000"
              />
            </label>
            <label>
              Observações (opcional)
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Contexto útil sobre este contato"
              />
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.is_vip}
                onChange={(e) => setForm({ ...form, is_vip: e.target.checked })}
              />
              Contato VIP (prioridade máxima)
            </label>
            {formError && <div className="error-box" role="alert">Erro ao salvar: {formError}</div>}
            <button className="primary-btn auth-submit" disabled={saving}>
              <Plus size={16} /> {saving ? "Salvando…" : "Cadastrar contato"}
            </button>
          </form>
        </section>

        <ImportContacts
          supabase={supabase}
          workspaceContext={workspaceContext}
          existingPhones={(contacts ?? [])
            .map((c) => c.external_id)
            .filter((v): v is string => Boolean(v))}
          onImported={load}
        />
        </div>
      </div>
    </>
  );
}

export default function ContactsPage() {
  return (
    <SessionGate title="Contatos">
      {(ctx) => <Contacts {...ctx} />}
    </SessionGate>
  );
}
