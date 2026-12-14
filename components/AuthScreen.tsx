"use client";

import { useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ShieldCheck, Sparkles } from "lucide-react";

export function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><Sparkles size={19} /></div>
      <span>Nexo<span className="brand-light">BI</span></span>
    </div>
  );
}

export function UnconfiguredScreen() {
  return (
    <main className="auth-screen">
      <section className="auth-card">
        <Brand />
        <h1>Configuração necessária</h1>
        <p>Adicione NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY nas variáveis de ambiente da hospedagem para habilitar o acesso.</p>
        <p className="auth-help">Use o arquivo .env.example como referência. Nunca coloque a chave service_role no navegador.</p>
      </section>
    </main>
  );
}

export function LoadingScreen({ message = "Carregando seu espaço seguro…" }: { message?: string }) {
  return (
    <main className="auth-screen">
      <div className="auth-card">{message}</div>
    </main>
  );
}

export function AuthScreen({ supabase }: { supabase: SupabaseClient }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (mode === "signup" && !result.data.session) {
      setMessage("Conta criada. Confirme seu e-mail para concluir o acesso. Seu espaço NexoBI será criado automaticamente.");
    } else {
      setMessage("Acesso autorizado.");
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="brand auth-brand"><div className="brand-mark"><Sparkles size={19} /></div><span>Nexo<span className="brand-light">BI</span></span></div>
        <div className="auth-eyebrow">SEU ESPAÇO DE COMUNICAÇÃO</div>
        <h1>{mode === "login" ? "Que bom ter você de volta." : "Crie seu espaço NexoBI."}</h1>
        <p>{mode === "login" ? "Entre para acessar seu assistente pessoal." : "Sua conta terá um espaço privado criado automaticamente."}</p>
        <form onSubmit={submitAuth} className="auth-form">
          <label>E-mail<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@exemplo.com" /></label>
          <label>Senha<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres" /></label>
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar minha conta"}</button>
        </form>
        {message && <div className="auth-message" role="status">{message}</div>}
        <button className="auth-switch" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>
          {mode === "login" ? "Ainda não tem conta? Criar cadastro" : "Já tem conta? Entrar"}
        </button>
        <div className="auth-security"><ShieldCheck size={15} /> Acesso protegido pelo Supabase Auth</div>
      </section>
    </main>
  );
}
