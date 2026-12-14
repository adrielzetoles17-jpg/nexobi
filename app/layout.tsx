import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexoBI — Assistente pessoal",
  description: "Seu centro inteligente de comunicação e produtividade.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
