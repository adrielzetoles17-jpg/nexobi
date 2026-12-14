/**
 * Importação de contatos (CSV e vCard) — parsing e normalização puros,
 * executados no navegador. Nenhum arquivo sai do aparelho do usuário:
 * só os contatos escolhidos na prévia são gravados no Supabase.
 */

export interface ImportedContact {
  name: string;
  /** Telefone normalizado em E.164, ex.: +5569999990000 */
  phone: string;
  email: string | null;
}

export interface RejectedRow {
  /** Linha ou cartão de origem, para o usuário localizar no arquivo. */
  source: string;
  reason: string;
}

export interface ParseResult {
  contacts: ImportedContact[];
  rejected: RejectedRow[];
}

/**
 * Normaliza um telefone brasileiro para E.164 (+55 DDD número).
 * Aceita formatos com/sem +55, espaços, parênteses, hífen e o zero
 * de operadora (0 DDD número). Retorna null quando não dá para
 * normalizar com segurança — nesses casos a linha é rejeitada na
 * prévia em vez de importar um número errado.
 */
export function normalizeBrazilianPhone(raw: string): string | null {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  // Prefixo internacional discado 00
  if (digits.startsWith("00")) digits = digits.slice(2);
  // Código do Brasil
  if (digits.startsWith("55") && digits.length >= 12) digits = digits.slice(2);
  // Zero de operadora: 0 + DDD + número
  if (digits.startsWith("0") && digits.length >= 11) digits = digits.slice(1);

  // Restante: DDD (2) + número (8 fixo ou 9 celular)
  if (digits.length !== 10 && digits.length !== 11) return null;
  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);
  if (ddd.startsWith("0")) return null;
  // Celular brasileiro tem 9 dígitos e começa com 9
  if (number.length === 9 && !number.startsWith("9")) return null;
  // Fixo tem 8 dígitos e começa de 2 a 5
  if (number.length === 8 && !/^[2-5]/.test(number)) return null;

  return `+55${ddd}${number}`;
}

function clean(value: string | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function validEmail(value: string): string | null {
  const email = clean(value).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** Divide uma linha CSV respeitando aspas duplas e escapes "" */
function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      cells.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells.map((c) => c.trim());
}

function normalizeHeader(header: string): string {
  return header
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const NAME_HEADERS = [
  "nome", "name", "nome completo", "full name", "first name", "given name",
  "contato", "cliente",
];
const PHONE_HEADERS = [
  "telefone", "phone", "celular", "whatsapp", "numero", "number", "fone",
  "mobile", "phone 1 value", "phone 2 value", "telefone 1", "telefone 2",
];
const EMAIL_HEADERS = ["email", "e mail", "mail", "email 1 value", "email 2 value"];

function findColumn(headers: string[], candidates: string[]): number {
  for (const candidate of candidates) {
    const index = headers.indexOf(candidate);
    if (index >= 0) return index;
  }
  // Correspondência parcial: "phone 1 - value" do Google Contatos etc.
  for (let i = 0; i < headers.length; i++) {
    if (candidates.some((c) => headers[i].startsWith(c))) return i;
  }
  return -1;
}

/**
 * Lê um CSV (vírgula ou ponto e vírgula), mapeia colunas de nome,
 * telefone e e-mail pelos cabeçalhos mais comuns (incluindo a
 * exportação do Google Contatos) e devolve contatos válidos +
 * linhas rejeitadas com o motivo.
 */
export function parseContactsCsv(text: string): ParseResult {
  const lines = text
    .replace(/^﻿/, "")
    .split(/\r\n|\r|\n/)
    .filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { contacts: [], rejected: [] };

  const delimiter = lines[0].includes(";") && !lines[0].includes(",") ? ";" : ",";
  const headers = splitCsvLine(lines[0], delimiter).map(normalizeHeader);
  const nameCol = findColumn(headers, NAME_HEADERS);
  const phoneCol = findColumn(headers, PHONE_HEADERS);
  const emailCol = findColumn(headers, EMAIL_HEADERS);

  if (phoneCol < 0) {
    return {
      contacts: [],
      rejected: [
        {
          source: "cabeçalho",
          reason:
            "Não encontrei uma coluna de telefone (telefone, celular, whatsapp ou phone) no arquivo.",
        },
      ],
    };
  }

  const contacts: ImportedContact[] = [];
  const rejected: RejectedRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i], delimiter);
    const rawPhone = clean(cells[phoneCol]);
    const name = nameCol >= 0 ? clean(cells[nameCol]) : "";
    const email = emailCol >= 0 ? validEmail(cells[emailCol] ?? "") : null;
    const phone = normalizeBrazilianPhone(rawPhone);

    if (!phone) {
      rejected.push({
        source: `linha ${i + 1}`,
        reason: rawPhone
          ? `Telefone não reconhecido: "${rawPhone}"`
          : "Telefone vazio",
      });
      continue;
    }
    contacts.push({
      name: name || phone,
      phone,
      email,
    });
  }

  return { contacts, rejected };
}

/**
 * Lê um arquivo vCard (.vcf), formato de exportação do Android e do
 * Google Contatos. Usa FN (nome), o primeiro TEL válido e o EMAIL.
 */
export function parseContactsVCard(text: string): ParseResult {
  const cards = text.split(/BEGIN:VCARD/i).slice(1);
  const contacts: ImportedContact[] = [];
  const rejected: RejectedRow[] = [];

  cards.forEach((card, index) => {
    // Desfaz a quebra de linha dobrada do vCard (linha que começa com espaço)
    const unfolded = card.replace(/\r\n[ \t]|\n[ \t]/g, "");
    const fields = unfolded.split(/\r\n|\r|\n/);
    let name = "";
    let email: string | null = null;
    const phones: string[] = [];

    for (const field of fields) {
      const separator = field.indexOf(":");
      if (separator < 0) continue;
      const key = field.slice(0, separator).split(";")[0].trim().toUpperCase();
      const value = field.slice(separator + 1).trim();
      if (key === "FN") name = clean(value);
      else if (key === "N" && !name) {
        // N: sobrenome;nome — monta "nome sobrenome"
        const parts = value.split(";").map(clean).filter(Boolean);
        name = [parts[1], parts[0]].filter(Boolean).join(" ");
      } else if (key === "TEL") phones.push(value.replace(/^tel:/i, ""));
      else if (key === "EMAIL" && !email) email = validEmail(value);
    }

    const phone = phones
      .map((p) => normalizeBrazilianPhone(p))
      .find((p): p is string => p !== null);

    if (!phone) {
      rejected.push({
        source: name ? `cartão de ${name}` : `cartão ${index + 1}`,
        reason: phones.length
          ? `Telefone não reconhecido: "${phones[0]}"`
          : "Sem telefone no cartão",
      });
      return;
    }
    contacts.push({ name: name || phone, phone, email });
  });

  return { contacts, rejected };
}

export function parseContactsFile(fileName: string, text: string): ParseResult {
  if (/\.vcf$/i.test(fileName) || /BEGIN:VCARD/i.test(text)) {
    return parseContactsVCard(text);
  }
  return parseContactsCsv(text);
}

export interface ImportAnalysis {
  /** Contatos novos, prontos para importar. */
  fresh: ImportedContact[];
  /** Já existem no workspace (mesmo telefone). */
  existing: ImportedContact[];
  /** Repetidos dentro do próprio arquivo. */
  repeatedInFile: ImportedContact[];
}

/**
 * Separa os contatos do arquivo entre novos, já existentes no
 * workspace e repetidos no arquivo, comparando pelo telefone
 * normalizado. Telefones já cadastrados também são normalizados
 * antes da comparação, para pegar formatos antigos diferentes.
 */
export function analyzeImport(
  parsed: ImportedContact[],
  existingPhones: string[]
): ImportAnalysis {
  const existingSet = new Set(
    existingPhones
      .map((p) => normalizeBrazilianPhone(p) ?? p.trim())
      .filter(Boolean)
  );
  const seenInFile = new Set<string>();
  const fresh: ImportedContact[] = [];
  const existing: ImportedContact[] = [];
  const repeatedInFile: ImportedContact[] = [];

  for (const contact of parsed) {
    if (seenInFile.has(contact.phone)) {
      repeatedInFile.push(contact);
      continue;
    }
    seenInFile.add(contact.phone);
    if (existingSet.has(contact.phone)) existing.push(contact);
    else fresh.push(contact);
  }

  return { fresh, existing, repeatedInFile };
}

export const CSV_TEMPLATE = "nome,telefone,email\nMaria Silva,+55 69 99999-0000,maria@exemplo.com\n";
