"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import {
  Activity, ArrowUpRight, Bot, ChevronDown, CircleHelp,
  Clock3, Inbox, LogOut, MessageCircle, MoreHorizontal, Plus, Search,
  ShieldCheck, Sparkles, Users, WandSparkles, Zap
} from "lucide-react";

const activities = [
  { initials: "MC", name: "Mariana Costa", message: "Você consegue me enviar aquele arquivo?", time: "Há 4 min", status: "Aguardando revisão", tone: "amber" },
  { initials: "RF", name: "Rafael Ferreira", message: "Perfeito, combinado então!", time: "Há 18 min", status: "Rascunho criado", tone: "blue" },
  { initials: "JP", name: "João Pedro", message: "Obrigado pela ajuda, meu amigo.", time: "Há 32 min", status: "Organizada", tone: "green" },
];

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>Nexo<span className="brand-light">BI</span></span></div>
        <div className="workspace"><div className="workspace-avatar">A</div><div><strong>Meu espaço</strong><small>Plano pessoal</small></div><ChevronDown size={15}/></div>
        <div className="nav-label">ESPAÇO DE TRABALHO</div>
        <nav>
          <a className="nav-item active"><Activity size={18}/> Visão geral</a>
          <a className="nav-item"><MessageCircle size={18}/> Conversas <span className="nav-count">3</span></a>
          <a className="nav-item"><Users size={18}/> Contatos</a>
          <a className="nav-item"><Inbox size={18}/> Aprovações <span className="nav-dot"/></a>
        </nav>
        <div className="nav-label second">INTELIGÊNCIA</div>
        <nav>
          <a className="nav-item"><WandSparkles size={18}/> Meu estilo</a>
          <a className="nav-item"><Zap size={18}/> Regras e automações</a>
          <a className="nav-item"><ShieldCheck size={18}/> Segurança</a>
        </nav>
        <div className="sidebar-bottom"><div className="help"><CircleHelp size={17}/><span>Central de ajuda</span></div><div className="profile"><div className="profile-avatar">AZ</div><div><strong>Adriel</strong><small>Administrador</small></div><MoreHorizontal size={18}/></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Visão geral</strong></div><div className="top-actions"><button className="icon-btn"><Search size={18}/></button><button className="help-btn"><CircleHelp size={17}/> Ajuda</button><button className="help-btn" onClick={onSignOut}><LogOut size={15}/> Sair</button><div className="mini-avatar">AZ</div></div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> AMBIENTE DE DESENVOLVIMENTO</div><h1>Bom te ver, Adriel.</h1><p className="subtitle">Seu centro de comunicação inteligente começa aqui.</p></div><button className="primary-btn"><Plus size={17}/> Nova conversa</button></div>
          <div className="notice"><div className="notice-icon"><ShieldCheck size={19}/></div><div><strong>Modo seguro ativado</strong><p>O NexoBI está em modo de demonstração. Nenhuma mensagem real será enviada.</p></div><span className="notice-pill">Somente rascunhos</span></div>
          <div className="section-heading"><div><h2>Visão geral</h2><p>Acompanhe o que está acontecendo no seu espaço.</p></div><button className="period-btn">Últimos 7 dias <ChevronDown size={15}/></button></div>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Conversas acompanhadas</span><span className="stat-icon violet"><MessageCircle size={18}/></span></div><div className="stat-value">12</div><div className="stat-foot"><span className="positive">+ 3</span> nesta semana</div></div>
            <div className="stat-card"><div className="stat-top"><span>Rascunhos preparados</span><span className="stat-icon blue"><Bot size={18}/></span></div><div className="stat-value">8</div><div className="stat-foot">Prontos para sua revisão</div></div>
            <div className="stat-card"><div className="stat-top"><span>Aguardando aprovação</span><span className="stat-icon amber"><Clock3 size={18}/></span></div><div className="stat-value">2</div><div className="stat-foot">Precisam da sua atenção</div></div>
            <div className="stat-card"><div className="stat-top"><span>Contatos organizados</span><span className="stat-icon green"><Users size={18}/></span></div><div className="stat-value">15</div><div className="stat-foot">No seu espaço de trabalho</div></div>
          </div>
          <div className="dashboard-grid">
            <div className="panel activity-panel"><div className="panel-heading"><div><h3>Atividade recente</h3><p>O que aconteceu nas suas conversas.</p></div><button className="text-btn">Ver tudo <ArrowUpRight size={15}/></button></div>
              <div className="activity-list">{activities.map((item) => <div className="activity-row" key={item.initials}><div className="contact-avatar">{item.initials}</div><div className="activity-copy"><strong>{item.name}</strong><p>{item.message}</p><span>{item.time}</span></div><div className={`status ${item.tone}`}>{item.status}</div></div>)}</div>
              <button className="panel-link">Abrir central de conversas <ArrowUpRight size={15}/></button>
            </div>
            <div className="right-column">
              <div className="ai-card"><div className="ai-orb"><Sparkles size={21}/></div><div className="ai-kicker">INTELIGÊNCIA PESSOAL</div><h3>Seu jeito de conversar.<br/>Sua identidade.</h3><p>Configure seu estilo para que as sugestões tenham mais a sua voz.</p><button className="ai-btn">Configurar meu estilo <ArrowUpRight size={15}/></button></div>
              <div className="panel quick-panel"><div className="panel-heading"><div><h3>Comece por aqui</h3><p>Prepare seu assistente.</p></div></div><div className="quick-item"><div className="quick-icon"><WandSparkles size={17}/></div><div><strong>Defina seu estilo</strong><small>Ensine como você costuma escrever.</small></div><ArrowUpRight size={15}/></div><div className="quick-item"><div className="quick-icon"><Users size={17}/></div><div><strong>Organize seus contatos</strong><small>Escolha quem precisa de aprovação.</small></div><ArrowUpRight size={15}/></div></div>
            </div>
          </div>
          <footer><span> NexoBI · Versão inicial 0.1.0</span><span><span className="footer-dot"/> Ambiente demonstrativo · Dados fictícios</span></footer>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabase = useMemo(() => {
    if (!supabaseUrl || !supabaseAnonKey) return null;
    return createClient(supabaseUrl, supabaseAnonKey);
  }, [supabaseUrl, supabaseAnonKey]);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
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

  if (!supabase) {
    return <main className="auth-screen"><section className="auth-card"><div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>Nexo<span className="brand-light">BI</span></span></div><h1>Configuração necessária</h1><p>Adicione NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY nas variáveis de ambiente da hospedagem para habilitar o acesso.</p><p className="auth-help">Use o arquivo .env.example como referência. Nunca coloque a chave service_role no navegador.</p></section></main>;
  }
  if (!ready) return <main className="auth-screen"><div className="auth-card">Carregando seu espaço seguro…</div></main>;
  if (session) return <Dashboard onSignOut={() => supabase.auth.signOut()} />;

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="brand auth-brand"><div className="brand-mark"><Sparkles size={19}/></div><span>Nexo<span className="brand-light">BI</span></span></div>
        <div className="auth-eyebrow">SEU ESPAÇO DE COMUNICAÇÃO</div>
        <h1>{mode === "login" ? "Que bom ter você de volta." : "Crie seu espaço NexoBI."}</h1>
        <p>{mode === "login" ? "Entre para acessar seu assistente pessoal." : "Sua conta terá um espaço privado criado automaticamente."}</p>
        <form onSubmit={submitAuth} className="auth-form">
          <label>E-mail<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@exemplo.com"/></label>
          <label>Senha<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres"/></label>
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar minha conta"}</button>
        </form>
        {message && <div className="auth-message" role="status">{message}</div>}
        <button className="auth-switch" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>
          {mode === "login" ? "Ainda não tem conta? Criar cadastro" : "Já tem conta? Entrar"}
        </button>
        <div className="auth-security"><ShieldCheck size={15}/> Acesso protegido pelo Supabase Auth</div>
      </section>
    </main>
  );
}
