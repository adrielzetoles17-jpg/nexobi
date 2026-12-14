"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import { Brand, LoadingScreen } from "@/components/AuthScreen";

/**
 * Página de retorno dos links de e-mail do Supabase Auth
 * (confirmação de cadastro e recuperação de senha).
 * Troca o código/token da URL por uma sessão e volta para a home,
 * onde o onboarding cria o workspace do usuário.
 */
function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Configuração do Supabase ausente neste ambiente.");
      return;
    }

    const errorDescription =
      searchParams.get("error_description") ?? searchParams.get("error");
    if (errorDescription) {
      setError(decodeURIComponent(errorDescription.replace(/\+/g, " ")));
      return;
    }

    const code = searchParams.get("code");
    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") as EmailOtpType | null;

    async function finish() {
      if (!supabase) return;
      let failure: string | null = null;

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        failure = error?.message ?? null;
      } else if (tokenHash && type) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type,
        });
        failure = error?.message ?? null;
      } else {
        // Fluxo implícito: tokens vêm no fragmento da URL e o
        // supabase-js já os processa ao criar o cliente.
        const { data, error } = await supabase.auth.getSession();
        if (error) failure = error.message;
        else if (!data.session)
          failure = "Link inválido ou expirado. Solicite um novo e-mail de confirmação.";
      }

      if (failure) {
        setError(failure);
        return;
      }
      router.replace("/");
    }

    void finish();
  }, [router, searchParams]);

  if (!error) return <LoadingScreen message="Confirmando seu e-mail…" />;

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <Brand />
        <h1>Não foi possível confirmar</h1>
        <p>{error}</p>
        <p className="auth-help">
          Volte para a tela inicial, tente entrar com seu e-mail e senha ou
          crie a conta novamente para receber um novo link de confirmação.
        </p>
        <button className="primary-btn auth-submit" onClick={() => router.replace("/")}>
          Voltar para o início
        </button>
      </section>
    </main>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<LoadingScreen message="Confirmando seu e-mail…" />}>
      <AuthCallback />
    </Suspense>
  );
}
