import {
  Activity, ArrowUpRight, Bot, CheckCheck, ChevronDown, CircleHelp,
  Clock3, Inbox, MessageCircle, MoreHorizontal, Plus, Search, Send,
  ShieldCheck, Sparkles, Users, WandSparkles, Zap
} from "lucide-react";

const activities = [
  { initials: "MC", name: "Mariana Costa", message: "Você consegue me enviar aquele arquivo?", time: "Há 4 min", status: "Aguardando revisão", tone: "amber" },
  { initials: "RF", name: "Rafael Ferreira", message: "Perfeito, combinado então!", time: "Há 18 min", status: "Rascunho criado", tone: "blue" },
  { initials: "JP", name: "João Pedro", message: "Obrigado pela ajuda, meu amigo.", time: "Há 32 min", status: "Organizada", tone: "green" },
];

export default function Home() {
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
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Visão geral</strong></div><div className="top-actions"><button className="icon-btn"><Search size={18}/></button><button className="help-btn"><CircleHelp size={17}/> Ajuda</button><div className="mini-avatar">AZ</div></div></header>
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
