"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import { ensureWorkspace, type WorkspaceContext } from "@/lib/workspace";

export type NexoSessionState =
  | { status: "loading" }
  | { status: "unconfigured" }
  | { status: "signed-out"; supabase: SupabaseClient }
  | { status: "error"; supabase: SupabaseClient; session: Session; message: string }
  | {
      status: "ready";
      supabase: SupabaseClient;
      session: Session;
      workspaceContext: WorkspaceContext;
    };

/**
 * Sessão do Supabase Auth + workspace do usuário.
 * Ao detectar login, roda o onboarding (ensureWorkspace) uma vez por usuário.
 */
export function useNexoSession() {
  const [state, setState] = useState<NexoSessionState>({ status: "loading" });
  const onboardingFor = useRef<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setState({ status: "unconfigured" });
      return;
    }

    let cancelled = false;

    async function handleSession(session: Session | null) {
      if (!supabase || cancelled) return;
      if (!session) {
        onboardingFor.current = null;
        setState({ status: "signed-out", supabase });
        return;
      }
      if (onboardingFor.current === session.user.id) return;
      onboardingFor.current = session.user.id;
      setState({ status: "loading" });
      try {
        const workspaceContext = await ensureWorkspace(supabase, session.user);
        if (!cancelled) {
          setState({ status: "ready", supabase, session, workspaceContext });
        }
      } catch (error) {
        onboardingFor.current = null;
        if (!cancelled) {
          setState({
            status: "error",
            supabase,
            session,
            message:
              error instanceof Error
                ? error.message
                : "Não foi possível preparar seu espaço de trabalho.",
          });
        }
      }
    }

    supabase.auth.getSession().then(({ data }) => handleSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void handleSession(session);
    });
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
  }, []);

  return { state, signOut };
}
