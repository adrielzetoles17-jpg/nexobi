"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, WandSparkles } from "lucide-react";
import { SessionGate, type ReadyContext } from "@/components/SessionGate";
import {
  FORMALITY_LABELS,
  PREFERRED_LENGTH_LABELS,
  type Formality,
  type PreferredLength,
  type StyleExample,
  type StyleProfile,
} from "@/lib/types";

function Style({ supabase, workspaceContext }: ReadyContext) {
  const workspaceId = workspaceContext.workspace.id;
  const [profile, setProfile] = useState<StyleProfile | null>(null);
  const [examples, setExamples] = useState<StyleExample[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  const [profileName, setProfileName] = useState("");
  const [tone, setTone] = useState("");
  const [formality, setFormality] = useState<Formality>("balanced");
  const [preferredLength, setPreferredLength] = useState<PreferredLength>("balanced");
  const [preferredPhrases, setPreferredPhrases] = useState("");
  const [avoidedPhrases, setAvoidedPhrases] = useState("");

  const [exampleTitle, setExampleTitle] = useState("");
  const [exampleText, setExampleText] = useState("");
  const [exampleConsent, setExampleConsent] = useState(false);

  const load = useCallback(async () => {
    const [profileResult, examplesResult] = await Promise.all([
      supabase.from("style_profiles").select("*").eq("workspace_id", workspaceId).maybeSingle(),
      supabase
        .from("style_examples")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false }),
    ]);
    if (profileResult.error) {
      setError(profileResult.error.message);
      return;
    }
    if (examplesResult.error) {
      setError(examplesResult.error.message);
      return;
    }
    const loaded = profileResult.data as StyleProfile | null;
    setProfile(loaded);
    setExamples((examplesResult.data ?? []) as StyleExample[]);
    if (loaded) {
      setProfileName(loaded.profile_name);
      setTone(loaded.tone);
      setFormality(loaded.formality);
      setPreferredLength(loaded.preferred_length);
      setPreferredPhrases((loaded.preferred_phrases ?? []).join("\n"));
      setAvoidedPhrases((loaded.avoided_phrases ?? []).join("\n"));
    }
  }, [supabase, workspaceId]);

  useEffect(() => {
    void load();
  }, [load]);

  function parsePhrases(value: string): string[] {
    return value.split("\n").map((line) => line.trim()).filter(Boolean);
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      workspace_id: workspaceId,
      profile_name: profileName.trim() || "Meu estilo",
      tone: tone.trim() || "natural",
      formality,
      preferred_length: preferredLength,
      preferred_phrases: parsePhrases(preferredPhrases),
      avoided_phrases: parsePhrases(avoidedPhrases),
      updated_at: new Date().toISOString(),
    };
    const { error: saveError } = profile
      ? await supabase.from("style_profiles").update(payload).eq("id", profile.id)
      : await supabase.from("style_profiles").insert(payload);
    setSaving(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setNotice("Perfil de estilo salvo. Os próximos rascunhos já usam estas preferências.");
    await load();
  }

  async function addExample(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!exampleConsent) {
      setError("Confirme que você autoriza o uso deste exemplo para treinar o seu estilo.");
      return;
    }
    const { error: insertError } = await supabase.from("style_examples").insert({
      workspace_id: workspaceId,
      title: exampleTitle.trim(),
      sample_text: exampleText.trim(),
      consent_confirmed: true,
    });
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setExampleTitle("");
    setExampleText("");
    setExampleConsent(false);
    setNotice("Exemplo adicionado.");
    await load();
  }

  async function deleteExample(example: StyleExample) {
    setError("");
    const { error: deleteError } = await supabase
      .from("style_examples")
      .delete()
      .eq("id", example.id)
      .eq("workspace_id", workspaceId);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await load();
  }

  const loading = examples === null && !error;

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> MEU ESTILO</div>
          <h1>Como a IA escreve por você</h1>
          <p className="subtitle">
            Tom, formalidade e exemplos reais das suas mensagens orientam cada rascunho.
          </p>
        </div>
      </div>

      {error && <div className="error-box" role="alert">{error}</div>}
      {notice && <div className="notice"><div><strong>{notice}</strong></div></div>}
      {loading && (
        <section className="panel"><div className="empty-state">Carregando seu estilo…</div></section>
      )}

      {!loading && (
        <div className="content-grid">
          <section className="panel">
            <div className="panel-heading">
              <div><h3>Perfil de estilo</h3><p>Vale para todos os rascunhos deste workspace</p></div>
            </div>
            <form className="panel-form" onSubmit={saveProfile}>
              <label>
                Nome do perfil
                <input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Meu estilo" />
              </label>
              <label>
                Tom de voz
                <input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="Ex.: natural, direto, acolhedor" />
              </label>
              <label>
                Formalidade
                <select value={formality} onChange={(e) => setFormality(e.target.value as Formality)}>
                  {(Object.keys(FORMALITY_LABELS) as Formality[]).map((key) => (
                    <option key={key} value={key}>{FORMALITY_LABELS[key]}</option>
                  ))}
                </select>
              </label>
              <label>
                Tamanho preferido das respostas
                <select
                  value={preferredLength}
                  onChange={(e) => setPreferredLength(e.target.value as PreferredLength)}
                >
                  {(Object.keys(PREFERRED_LENGTH_LABELS) as PreferredLength[]).map((key) => (
                    <option key={key} value={key}>{PREFERRED_LENGTH_LABELS[key]}</option>
                  ))}
                </select>
              </label>
              <label>
                Expressões que você costuma usar (uma por linha)
                <textarea rows={3} value={preferredPhrases} onChange={(e) => setPreferredPhrases(e.target.value)} />
              </label>
              <label>
                Expressões a evitar (uma por linha)
                <textarea rows={3} value={avoidedPhrases} onChange={(e) => setAvoidedPhrases(e.target.value)} />
              </label>
              <button className="primary-btn auth-submit" type="submit" disabled={saving}>
                {saving ? "Salvando…" : "Salvar perfil"}
              </button>
            </form>
          </section>

          <div className="right-column">
            <section className="panel">
              <div className="panel-heading">
                <div><h3>Exemplos do seu jeito de escrever</h3><p>{examples?.length ?? 0} exemplo(s)</p></div>
              </div>
              {examples && examples.length === 0 && (
                <div className="empty-state">
                  <WandSparkles size={22} />
                  <p>Nenhum exemplo ainda.</p>
                  <p>Cole mensagens reais suas para a IA imitar o seu jeito.</p>
                </div>
              )}
              {examples && examples.length > 0 && (
                <div className="activity-list">
                  {examples.map((example) => (
                    <div className="activity-row" key={example.id}>
                      <div className="activity-copy">
                        <strong>{example.title}</strong>
                        <p className="wrap-text">{example.sample_text}</p>
                      </div>
                      <button
                        className="help-btn danger-btn"
                        onClick={() => void deleteExample(example)}
                        aria-label={`Excluir exemplo ${example.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div><h3>Adicionar exemplo</h3><p>Uma mensagem típica sua, com suas palavras</p></div>
              </div>
              <form className="panel-form" onSubmit={addExample}>
                <label>
                  Título
                  <input required value={exampleTitle} onChange={(e) => setExampleTitle(e.target.value)} placeholder="Ex.: resposta para cliente novo" />
                </label>
                <label>
                  Texto do exemplo
                  <textarea required rows={4} value={exampleText} onChange={(e) => setExampleText(e.target.value)} />
                </label>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={exampleConsent}
                    onChange={(e) => setExampleConsent(e.target.checked)}
                  />
                  Autorizo o uso deste texto para orientar os rascunhos do meu workspace
                </label>
                <button className="primary-btn auth-submit" type="submit">
                  <Plus size={15} /> Adicionar exemplo
                </button>
              </form>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

export default function StylePage() {
  return (
    <SessionGate title="Meu estilo">
      {(ctx) => <Style {...ctx} />}
    </SessionGate>
  );
}
