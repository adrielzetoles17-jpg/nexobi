"use client";

import { useRef, useState } from "react";
import { Download, FileUp, Upload } from "lucide-react";
import type { ReadyContext } from "@/components/SessionGate";
import {
  CSV_TEMPLATE,
  analyzeImport,
  parseContactsFile,
  type ImportAnalysis,
  type RejectedRow,
} from "@/lib/import-contacts";

interface Preview {
  fileName: string;
  analysis: ImportAnalysis;
  rejected: RejectedRow[];
}

interface ImportReport {
  imported: number;
  skippedExisting: number;
  skippedRepeated: number;
  errors: string[];
}

/**
 * Importação em lote de contatos a partir de CSV ou vCard (.vcf),
 * formatos de exportação do Google Contatos e do celular.
 * O arquivo é lido e analisado no navegador; só os contatos novos
 * confirmados na prévia são gravados, respeitando o RLS do workspace.
 */
export function ImportContacts({
  supabase,
  workspaceContext,
  existingPhones,
  onImported,
}: Pick<ReadyContext, "supabase" | "workspaceContext"> & {
  existingPhones: string[];
  onImported: () => Promise<void>;
}) {
  const workspaceId = workspaceContext.workspace.id;
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);

  async function handleFile(file: File) {
    setError("");
    setReport(null);
    setPreview(null);
    try {
      const text = await file.text();
      const parsed = parseContactsFile(file.name, text);
      if (parsed.contacts.length === 0 && parsed.rejected.length === 0) {
        setError("Não encontrei contatos neste arquivo. Confira se ele é um CSV ou vCard (.vcf) válido.");
        return;
      }
      setPreview({
        fileName: file.name,
        analysis: analyzeImport(parsed.contacts, existingPhones),
        rejected: parsed.rejected,
      });
    } catch {
      setError("Não consegui ler este arquivo. Tente exportar novamente em CSV ou vCard (.vcf).");
    }
  }

  async function runImport() {
    if (!preview) return;
    const { fresh, existing, repeatedInFile } = preview.analysis;
    setImporting(true);
    setError("");
    const errors: string[] = [];
    let imported = 0;

    // Lotes de 200 para não estourar o limite da API em arquivos grandes
    for (let i = 0; i < fresh.length; i += 200) {
      const batch = fresh.slice(i, i + 200).map((contact) => ({
        workspace_id: workspaceId,
        display_name: contact.name,
        channel: "whatsapp_business",
        external_id: contact.phone,
        is_vip: false,
        notes: contact.email ? `E-mail: ${contact.email}` : null,
      }));
      const { error: insertError } = await supabase.from("contacts").insert(batch);
      if (insertError) {
        errors.push(insertError.message);
        break;
      }
      imported += batch.length;
    }

    setImporting(false);
    setReport({
      imported,
      skippedExisting: existing.length,
      skippedRepeated: repeatedInFile.length,
      errors,
    });
    setPreview(null);
    if (fileInput.current) fileInput.current.value = "";
    if (imported > 0) await onImported();
  }

  function downloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "modelo-contatos-nexobi.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const analysis = preview?.analysis;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Importar contatos</h3>
          <p>Traga todos os números já salvos de uma vez, sem cadastrar um a um.</p>
        </div>
      </div>

      <div className="import-help">
        <p>
          No <strong>Google Contatos</strong> (contacts.google.com), abra
          Exportar e baixe em <strong>Google CSV</strong> ou{" "}
          <strong>vCard</strong>. No celular Android, em Contatos &gt;
          Configurações &gt; Exportar, você gera um arquivo <strong>.vcf</strong>.
          Depois é só selecionar o arquivo aqui: a análise acontece no seu
          aparelho e nada é importado antes da sua confirmação.
        </p>
      </div>

      <div className="import-actions">
        <label className="primary-btn import-file-btn">
          <FileUp size={16} /> Escolher arquivo CSV ou vCard
          <input
            ref={fileInput}
            type="file"
            accept=".csv,.vcf,text/csv,text/vcard"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
        </label>
        <button type="button" className="help-btn" onClick={downloadTemplate}>
          <Download size={15} /> Baixar modelo CSV
        </button>
      </div>

      {error && <div className="error-box" role="alert">{error}</div>}

      {preview && analysis && (
        <div className="import-preview">
          <strong>Prévia de {preview.fileName}</strong>
          <ul className="import-summary">
            <li><strong>{analysis.fresh.length}</strong> contato(s) novo(s), prontos para importar</li>
            <li><strong>{analysis.existing.length}</strong> já existem neste workspace (serão ignorados)</li>
            <li><strong>{analysis.repeatedInFile.length}</strong> repetido(s) dentro do arquivo (serão ignorados)</li>
            <li><strong>{preview.rejected.length}</strong> linha(s) inválida(s)</li>
          </ul>

          {analysis.fresh.length > 0 && (
            <div className="import-list">
              {analysis.fresh.slice(0, 8).map((contact) => (
                <div className="import-row" key={contact.phone}>
                  <span>{contact.name}</span>
                  <small>{contact.phone}{contact.email ? ` · ${contact.email}` : ""}</small>
                </div>
              ))}
              {analysis.fresh.length > 8 && (
                <div className="import-row">
                  <small>… e mais {analysis.fresh.length - 8} contato(s)</small>
                </div>
              )}
            </div>
          )}

          {preview.rejected.length > 0 && (
            <details className="import-rejected">
              <summary>Ver linhas inválidas ({preview.rejected.length})</summary>
              <ul>
                {preview.rejected.slice(0, 20).map((row, i) => (
                  <li key={i}>{row.source}: {row.reason}</li>
                ))}
                {preview.rejected.length > 20 && (
                  <li>… e mais {preview.rejected.length - 20}</li>
                )}
              </ul>
            </details>
          )}

          <div className="draft-actions">
            <button
              type="button"
              className="help-btn"
              disabled={importing}
              onClick={() => setPreview(null)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="primary-btn"
              disabled={importing || analysis.fresh.length === 0}
              onClick={() => void runImport()}
            >
              <Upload size={15} />
              {importing
                ? "Importando…"
                : `Importar ${analysis.fresh.length} contato(s) novo(s)`}
            </button>
          </div>
        </div>
      )}

      {report && (
        <div className="auth-message import-report" role="status">
          <strong>Importação concluída.</strong>{" "}
          {report.imported} importado(s), {report.skippedExisting} ignorado(s)
          por já existirem, {report.skippedRepeated} repetido(s) no arquivo.
          {report.errors.length > 0 && (
            <> Erros: {report.errors.join("; ")}</>
          )}
        </div>
      )}
    </section>
  );
}
