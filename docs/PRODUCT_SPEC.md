# NexoBI — especificação do produto

## Visão
Assistente pessoal de comunicação com IA que aprende preferências de escrita a partir de exemplos autorizados, entende contexto e prepara respostas naturais, mantendo o usuário no controle.

## Princípios
- Começar em modo rascunho; nenhuma mensagem é enviada automaticamente no MVP.
- VIPs, assuntos sensíveis, baixa confiança, pedidos financeiros, saúde, jurídico, conflitos e compromissos exigem aprovação humana.
- Botão global de pausa e opção de assumir a conversa.
- Usar integrações oficiais; não automatizar WhatsApp pessoal por métodos não oficiais.
- Isolar dados por usuário/organização e manter segredos fora do código.
- Permitir revisar e apagar exemplos de estilo e histórico.

## MVP
1. Autenticação e espaço de trabalho.
2. Painel responsivo: visão geral, contatos, conversas e aprovações.
3. Perfil de estilo editável e exemplos de escrita adicionados voluntariamente.
4. Gerador de respostas em modo rascunho, com contexto selecionado.
5. Regras por contato: rascunho, aprovação obrigatória ou automação limitada (fase posterior).
6. Auditoria, pausa global e histórico.
7. Integração WhatsApp Business oficial somente após credenciais e testes.

## Fora do MVP
WhatsApp pessoal automatizado, envio autônomo irrestrito, pagamentos SaaS, Gmail/Outlook e treinamento de modelo próprio.

## Arquitetura a validar
Next.js + TypeScript; backend server-side; Supabase PostgreSQL/Auth com RLS testada; GitHub para código; hospedagem escolhida após validar compatibilidade e custos; provedor de IA intercambiável. Chaves nunca ficam no navegador.

## Estado atual conhecido
O Supabase NexoBI está ativo. Seu schema public contém tabelas antigas de gestão comercial (empresas, unidades, usuarios, clientes, categorias e produtos), todas vazias e com RLS habilitada. Elas não representam o domínio de conversas. Preservar essas tabelas; auditar policies antes de novas migrations.
