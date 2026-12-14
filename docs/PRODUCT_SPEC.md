# Especificação do produto — NexoBI

## Visão
O NexoBI é um assistente pessoal de comunicação que acompanha conversas, compreende contexto autorizado e prepara respostas naturais. A automação deve ser gradual, controlável e auditável.

## Usuário inicial
Uma pessoa usando o sistema para administrar conversas do WhatsApp Business. A arquitetura será preparada para múltiplos workspaces, mas o MVP será validado primeiro em uso pessoal.

## Funcionalidades do MVP
1. Caixa de entrada com conversas, mensagens e estado do atendimento.
2. Cadastro de contatos e contexto mínimo necessário.
3. Regras por contato: manual, sugerir, exigir aprovação ou automação limitada.
4. Geração de rascunhos com contexto autorizado e estilo aprovado.
5. Aprovação: editar, aprovar ou rejeitar respostas pendentes.
6. Controle humano: pausar globalmente ou por conversa e assumir atendimento.
7. Encaminhamento de assuntos urgentes, delicados, ambíguos ou fora das regras.
8. Auditoria de decisões, aprovações, alterações e envios.

## Política de decisão inicial
- Contatos novos: somente sugerir respostas.
- Contatos VIP: sempre exigir aprovação.
- Assuntos sensíveis, conflitos, saúde, dinheiro, jurídico, segurança ou urgência: não enviar automaticamente.
- Baixa confiança ou contexto insuficiente: manter como rascunho e pedir orientação.
- Regra ausente: não presumir autorização para enviar.
- Pausa global ou da conversa: bloquear envios automáticos.

## Fora do MVP
WhatsApp pessoal por meios não oficiais, envio em massa, Instagram, Gmail/Outlook, cadastro público, planos e pagamentos.

## Critérios de aceite
- Nenhuma mensagem é enviada sem regra explícita.
- VIPs e assuntos sensíveis exigem aprovação.
- O usuário pode pausar e assumir conversas.
- Falhas não geram envios duplicados.
- Dados de workspaces ficam isolados.
- Segredos nunca são versionados no Git.

## Etapas
1. Fundamentos e autenticação.
2. Banco, isolamento e auditoria.
3. Painel de contatos e conversas.
4. Motor de regras e aprovações.
5. Rascunhos com IA.
6. Integração oficial WhatsApp Business em ambiente de testes.
7. Testes, observabilidade e implantação.

Começar em modo de sugestão; ativar automação somente após testes e autorização explícita.