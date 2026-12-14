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
