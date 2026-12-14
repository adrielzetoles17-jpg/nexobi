"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, Inbox, LogOut, MessageCircle, ShieldCheck, Users, WandSparkles, Zap,
} from "lucide-react";
import { Brand } from "./AuthScreen";
import { initials, ROLE_LABELS, type Workspace, type WorkspaceRole } from "@/lib/types";

interface AppShellProps {
  workspace: Workspace;
  role: WorkspaceRole;
  userEmail: string;
  title: string;
  onSignOut: () => void;
  children: ReactNode;
}

const INTELLIGENCE_ITEMS = [
  { label: "Aprovações", icon: Inbox, href: "/aprovacoes" },
  { label: "Meu estilo", icon: WandSparkles, href: "/estilo" },
  { label: "Regras e automações", icon: Zap, href: "/regras" },
];

export function AppShell({ workspace, role, userEmail, title, onSignOut, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <main className="shell">
      <aside className="sidebar">
        <Brand />
        <div className="workspace">
          <div className="workspace-avatar">{initials(workspace.name)}</div>
          <div><strong>{workspace.name}</strong><small>{ROLE_LABELS[role]}</small></div>
        </div>
        <div className="nav-label">ESPAÇO DE TRABALHO</div>
        <nav>
          <Link href="/" className={`nav-item${pathname === "/" ? " active" : ""}`}><Activity size={18} /> Visão geral</Link>
          <Link href="/conversas" className={`nav-item${pathname === "/conversas" ? " active" : ""}`}><MessageCircle size={18} /> Conversas</Link>
          <Link href="/contatos" className={`nav-item${pathname === "/contatos" ? " active" : ""}`}><Users size={18} /> Contatos</Link>
        </nav>
        <div className="nav-label second">INTELIGÊNCIA</div>
        <nav>
          {INTELLIGENCE_ITEMS.map(({ label, icon: Icon, href }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item${pathname === href ? " active" : ""}`}
            >
              <Icon size={18} /> {label}
            </Link>
          ))}
          <span className="nav-item disabled" aria-disabled="true">
            <ShieldCheck size={18} /> Segurança <span className="soon-badge">em breve</span>
          </span>
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="profile-avatar">{initials(userEmail)}</div>
            <div><strong>{userEmail}</strong><small>{ROLE_LABELS[role]}</small></div>
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{title}</strong></div>
          <div className="top-actions">
            <button className="help-btn" onClick={onSignOut}><LogOut size={15} /> Sair</button>
            <div className="mini-avatar">{initials(userEmail)}</div>
          </div>
        </header>
        <div className="content">
          {children}
          <footer>
            <span>NexoBI · Versão inicial 0.1.0</span>
            <span><span className="footer-dot" /> Dados reais do seu workspace</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
