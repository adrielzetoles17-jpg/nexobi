"use client";

import type { ReactNode } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useNexoSession } from "@/hooks/useNexoSession";
import type { WorkspaceContext } from "@/lib/workspace";
import { AuthScreen, LoadingScreen, UnconfiguredScreen } from "./AuthScreen";
import { AppShell } from "./AppShell";

export interface ReadyContext {
  supabase: SupabaseClient;
  session: Session;
  workspaceContext: WorkspaceContext;
}

/**
 * Portão de acesso das telas internas: trata configuração ausente,
 * carregamento, usuário deslogado (tela de login) e erro de onboarding.
 * Quando está tudo pronto, renderiza o AppShell com o conteúdo da tela.
 */
export function SessionGate({
  title,
  children,
}: {
  title: string;
  children: (ctx: ReadyContext) => ReactNode;
}) {
  const { state, signOut } = useNexoSession();

  if (state.status === "unconfigured") return <UnconfiguredScreen />;
  if (state.status === "loading") return <LoadingScreen />;
  if (state.status === "signed-out") return <AuthScreen supabase={state.supabase} />;
  if (state.status === "error") {
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <h1>Algo deu errado</h1>
          <p>Não foi possível preparar seu espaço de trabalho: {state.message}</p>
          <button className="primary-btn auth-submit" onClick={() => window.location.reload()}>
            Tentar novamente
          </button>
          <button className="auth-switch" onClick={signOut}>Sair da conta</button>
        </section>
      </main>
    );
  }

  const { workspace, role } = state.workspaceContext;
  return (
    <AppShell
      workspace={workspace}
      role={role}
      userEmail={state.session.user.email ?? ""}
      title={title}
      onSignOut={signOut}
    >
      {children({
        supabase: state.supabase,
        session: state.session,
        workspaceContext: state.workspaceContext,
      })}
    </AppShell>
  );
}
