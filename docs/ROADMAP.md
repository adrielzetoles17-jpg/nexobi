# Plano de execução — NexoBI

## Etapa 0 — segurança e alinhamento
- [x] Confirmar repositório, branch e visibilidade.
- [x] Confirmar projeto Supabase ativo.
- [x] Inventariar tabelas antigas sem alterar dados.
- [x] Auditar policies, permissões e funções.
- [x] Corrigir permissões de funções antigas e limitar função auxiliar à schema privada.
- [ ] Tornar o repositório privado (ação administrativa ainda não disponível pela conexão).

## Etapa 1 — fundação funcional
- [x] Criar aplicação Next.js + TypeScript e layout responsivo inicial.
- [x] Implementar tela de login/cadastro com Supabase Auth.
- [x] Criar workspace e perfil de estilo automaticamente no cadastro.
- [x] Criar tabelas do domínio de conversas, rascunhos, aprovações e auditoria.
- [x] Habilitar RLS e políticas por workspace.
- [x] Impedir relacionamentos entre workspaces diferentes por chaves estrangeiras compostas.
- [x] Tornar a trilha de auditoria somente leitura e inserção pelo cliente.
- [x] Executar typecheck e build no GitHub Actions (CI passou em 14/12/2026).
- [ ] Executar testes de ponta a ponta.
- [ ] Criar painel com dados reais (o painel atual ainda exibe dados demonstrativos).

## Etapa 2 — inteligência de escrita
- [ ] Tela para editar perfil de estilo.
- [ ] Cadastro e exclusão de exemplos autorizados.
- [ ] Gerador de rascunhos com contexto selecionado.
- [ ] Avaliação e edição das sugestões.
- [ ] Histórico e auditoria visíveis.

## Etapa 3 — operação assistida
- [ ] CRUD de contatos e conversas.
- [ ] Fila de aprovação.
- [ ] Pausa global e assumir conversa.
- [ ] Testes de isolamento multiusuário e cenários de falha.

## Etapa 4 — integrações
- [ ] Definir integração oficial elegível do WhatsApp Business.
- [ ] Configurar webhooks e segredos no ambiente de servidor.
- [ ] Testar em ambiente de desenvolvimento.
- [ ] Ativar envio somente após aprovação explícita e testes.

## Regra de entrega
Uma etapa só será considerada concluída com código commitado, testes executados e evidência verificável. Documentação não equivale a aplicação publicada.
