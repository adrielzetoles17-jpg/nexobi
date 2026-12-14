# NexoBI

Assistente pessoal inteligente com IA e automações.

> Projeto em desenvolvimento. O nome do produto será **NexoBI**; a primeira versão será um assistente pessoal para organizar e apoiar conversas, começando pela integração oficial com WhatsApp Business.

## Objetivo

Construir um assistente que compreenda o contexto das conversas, sugira ou prepare respostas no estilo de comunicação do usuário e automatize apenas o que estiver dentro de regras explícitas.

## Princípios do produto

- **Controle do usuário:** permitir pausar a automação e assumir uma conversa a qualquer momento.
- **Aprovação por risco:** contatos e assuntos sensíveis podem exigir aprovação antes do envio.
- **Sem invenções:** quando houver dúvida, urgência ou assunto delicado, encaminhar ao usuário.
- **Privacidade:** isolar dados, credenciais e históricos por conta; coletar somente o necessário.
- **Integrações oficiais:** priorizar APIs oficiais e respeitar as políticas das plataformas.
- **Evolução segura:** começar com um MVP pessoal e preparar a arquitetura para múltiplos usuários no futuro.

## Escopo inicial (MVP)

1. Painel para visualizar conversas e contatos.
2. Regras por contato: resposta automática, resposta com aprovação ou encaminhamento.
3. Geração de sugestões de resposta com contexto autorizado.
4. Histórico de decisões e mensagens processadas.
5. Controles para pausar, retomar e assumir conversas.
6. Integração inicial com WhatsApp Business Platform, condicionada à configuração e aprovação das credenciais da Meta.

Integrações com Gmail e Outlook ficam para etapas posteriores.

## Arquitetura inicial a validar

A arquitetura técnica será definida antes de implementar integrações. As opções em avaliação incluem:

- Interface web para o painel administrativo.
- Backend/API para regras, integrações e processamento.
- Banco de dados relacional para usuários, contatos, conversas e auditoria.
- Provedor de IA para interpretação de contexto e elaboração de respostas.
- Hospedagem em nuvem para operação contínua.

A escolha final de serviços considerará segurança, custos, limites das APIs e facilidade de manutenção.

## Etapas de desenvolvimento

- [x] Criar o repositório e registrar a visão inicial do produto.
- [ ] Definir requisitos e fluxos do MVP.
- [ ] Fechar arquitetura e modelo de dados.
- [ ] Implementar estrutura do projeto e autenticação.
- [ ] Criar painel de conversas, contatos e regras.
- [ ] Integrar ambiente de testes do WhatsApp Business.
- [ ] Testar aprovação, automação, pausa e encaminhamento.
- [ ] Preparar implantação em nuvem.

## Segurança e limites

- Não armazenar tokens ou senhas no código ou no Git.
- Usar variáveis de ambiente e gestão segura de segredos.
- Não automatizar WhatsApp pessoal por métodos não oficiais.
- Exigir confirmação humana para ações sensíveis e envios de alto risco.
- Registrar eventos importantes para auditoria e diagnóstico.

---

**Status:** documentação inicial. Nenhuma integração externa ou automação de mensagens está ativa ainda.
