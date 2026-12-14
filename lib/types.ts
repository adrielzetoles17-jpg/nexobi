/** Tipos do domínio de comunicação, espelhando o schema real do Supabase. */

export type Channel = "manual" | "whatsapp_business" | "email";
export type ConversationStatus = "open" | "paused" | "closed";
export type MessageDirection = "inbound" | "outbound";
export type WorkspaceRole = "owner" | "admin" | "member";

export interface Workspace {
  id: string;
  owner_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  workspace_id: string;
  display_name: string;
  channel: Channel;
  external_id: string | null;
  is_vip: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  workspace_id: string;
  contact_id: string;
  channel: Channel;
  status: ConversationStatus;
  last_message_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Conversa com o contato associado, como retornada pelo select com join. */
export interface ConversationWithContact extends Conversation {
  contact: { display_name: string; is_vip: boolean } | null;
}

export interface Message {
  id: string;
  workspace_id: string;
  conversation_id: string;
  direction: MessageDirection;
  body: string;
  external_message_id: string | null;
  created_at: string;
}

export const CHANNEL_LABELS: Record<Channel, string> = {
  manual: "Manual",
  whatsapp_business: "WhatsApp Business",
  email: "E-mail",
};

export const CONVERSATION_STATUS_LABELS: Record<ConversationStatus, string> = {
  open: "Aberta",
  paused: "Pausada",
  closed: "Encerrada",
};

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  member: "Membro",
};

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export type DraftStatus = "draft" | "approved" | "rejected" | "sent" | "archived";
export type ApprovalDecision = "pending" | "approved" | "rejected";
export type Formality = "casual" | "balanced" | "formal";
export type PreferredLength = "short" | "balanced" | "detailed";
export type RuleMode = "draft_only" | "approval_required" | "limited_automation";

export interface ReplyDraft {
  id: string;
  workspace_id: string;
  conversation_id: string;
  source_context: string | null;
  suggested_text: string;
  status: DraftStatus;
  model_label: string | null;
  created_at: string;
  updated_at: string;
}

/** Rascunho com a conversa e o contato associados (select com join). */
export interface ReplyDraftWithConversation extends ReplyDraft {
  conversation: {
    id: string;
    channel: Channel;
    contact: { display_name: string; is_vip: boolean } | null;
  } | null;
}

export interface StyleProfile {
  id: string;
  workspace_id: string;
  profile_name: string;
  tone: string;
  formality: Formality;
  preferred_length: PreferredLength;
  preferred_phrases: string[];
  avoided_phrases: string[];
  created_at: string;
  updated_at: string;
}

export interface StyleExample {
  id: string;
  workspace_id: string;
  title: string;
  sample_text: string;
  consent_confirmed: boolean;
  created_at: string;
}

export interface ContactRule {
  id: string;
  workspace_id: string;
  contact_id: string;
  mode: RuleMode;
  require_approval: boolean;
  created_at: string;
  updated_at: string;
}

export const DRAFT_STATUS_LABELS: Record<DraftStatus, string> = {
  draft: "Aguardando revisão",
  approved: "Aprovado",
  rejected: "Rejeitado",
  sent: "Enviado",
  archived: "Arquivado",
};

export const FORMALITY_LABELS: Record<Formality, string> = {
  casual: "Casual",
  balanced: "Equilibrado",
  formal: "Formal",
};

export const PREFERRED_LENGTH_LABELS: Record<PreferredLength, string> = {
  short: "Curta",
  balanced: "Equilibrada",
  detailed: "Detalhada",
};

export const RULE_MODE_LABELS: Record<RuleMode, string> = {
  draft_only: "Somente rascunho",
  approval_required: "Aprovação obrigatória",
  limited_automation: "Automação limitada",
};

export const RULE_MODE_DESCRIPTIONS: Record<RuleMode, string> = {
  draft_only: "A IA só sugere rascunhos; nada é enviado sem você agir.",
  approval_required: "Toda resposta precisa da sua aprovação antes do envio.",
  limited_automation: "Respostas simples podem ser enviadas automaticamente (requer canal conectado).",
};
