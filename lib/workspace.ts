import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Workspace, WorkspaceRole } from "./types";

export interface WorkspaceContext {
  workspace: Workspace;
  role: WorkspaceRole;
}

/**
 * Onboarding: garante que o usuário logado tenha um workspace e uma
 * linha em workspace_members.
 *
 * O trigger `on_auth_user_created_nexobi` já cria o workspace (e o
 * perfil de estilo) no cadastro, mas não cria a linha de membro.
 * Este fluxo cobre os dois casos sem alterar o banco:
 * 1. Se já existe vínculo em workspace_members, usa esse workspace.
 * 2. Senão, usa o workspace do qual o usuário é dono (criado pelo trigger).
 * 3. Se nem isso existir, cria o workspace — a política RLS
 *    `workspaces_owner_all` permite insert com owner_id = auth.uid().
 * 4. Garante a linha em workspace_members com papel "owner" — a
 *    política `workspace_members_owner_manage` permite ao dono
 *    gerenciar os membros do próprio workspace.
 *
 * A função é idempotente e pode ser chamada a cada login.
 */
export async function ensureWorkspace(
  supabase: SupabaseClient,
  user: User,
): Promise<WorkspaceContext> {
  const { data: membership, error: membershipError } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (membershipError) throw membershipError;

  if (membership) {
    const { data: workspace, error } = await supabase
      .from("workspaces")
      .select("*")
      .eq("id", membership.workspace_id)
      .single();
    if (error) throw error;
    return { workspace, role: membership.role as WorkspaceRole };
  }

  const { data: owned, error: ownedError } = await supabase
    .from("workspaces")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (ownedError) throw ownedError;

  let workspace = owned as Workspace | null;
  if (!workspace) {
    const { data, error } = await supabase
      .from("workspaces")
      .insert({ owner_id: user.id, name: "Meu espaço" })
      .select("*")
      .single();
    if (error) throw error;
    workspace = data as Workspace;
  }

  const { error: memberInsertError } = await supabase
    .from("workspace_members")
    .insert({ workspace_id: workspace.id, user_id: user.id, role: "owner" });
  // 23505 = unique_violation: a linha já existe (corrida entre abas), tudo bem.
  if (memberInsertError && memberInsertError.code !== "23505") {
    throw memberInsertError;
  }

  return { workspace, role: "owner" };
}
