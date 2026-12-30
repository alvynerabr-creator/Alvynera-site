# Alvynera · Plano de trabalho

**Revisão de 21 de dezembro de 2026** · [Portal da equipe](https://alvynera-contas.alvynera-br.workers.dev/#admin) · [Configuração](README.md)

A integração de idade está preparada. Falta validar o fluxo com a Yoti e habilitar a operação real conforme o [guia de ativação](IDADE.md). Enquanto o serviço estiver desligado, uma conta nova pode entrar pelo Google e testar o chat offline. Ela permanece sem acesso ao fórum e à loja. A equipe pode testar assinaturas no laboratório sem comprar um plano ou simular uma idade na conta real.

## Como testar e organizar a equipe

1. Em **Minha conta**, abra o único painel exibido para sua função. A conta oficial entra no **Painel do fundador** e uma conta técnica entra no **Painel do desenvolvedor**. Use o seletor **Seção** para acessar as ferramentas liberadas. Em **Modelos e testes → Abrir simulador**, compare os seis planos. Em **Anti-Raid**, os números da última leitura ficam separados dos valores de simulação.
2. Quem for integrar a equipe gera um código em **Minha conta → Convite para a equipe**. O código identifica a conta uma vez por até 15 minutos. Compartilhe-o em particular com o fundador. Não envie senha ou código de autenticação.
3. Em **Equipe → Novo acesso**, informe cargo, senioridade, classe, departamento, divisão, ambiente, ferramentas, prazo e justificativa. O fundador precisa confirmar senha e autenticador no navegador principal após entrar pelo Google. A autorização vale por cinco minutos. A validade é de 1 a 90 dias. Registre o identificador curto junto à nomeação para distinguir pessoas com o mesmo cargo.
4. Para transferir alguém, edite o registro e confira novamente as ferramentas. Para interromper o acesso, clique em **Suspender**. A próxima requisição já consulta a nova autorização. Confira o resultado em **Auditoria**. A tela mostra até 200 vínculos e 50 alterações recentes.
5. Revise acessos em produção antes de renovar. Cargos são descrições internas do projeto. A estrutura societária e executiva fica reservada para planejamento.

## Quem pode fazer o quê

O nível organiza a equipe. Cada ação exige verificação da identidade, situação da conta, ambiente, classe, divisão, prazo e ferramenta. Idade e assinatura são verificadas separadamente. A equipe usa um portal que adapta as seções a cada autorização.

| Classe | Nível | Limite inicial |
| --- | --- | --- |
| FND · Fundador | 7 | Única classe que gerencia a equipe. Vinculação privada no servidor, fora dos convites. |
| DEV · Desenvolvedor | 6 | Laboratório. Indicadores em produção fora de Qualidade. Infraestrutura e Cibersegurança também podem receber monitoramento. |
| MGR · Gerente | 5 | Ferramentas selecionadas para a divisão administrativa. |
| CRD · Coordenador | 4 | Mesmo limite por divisão, com seleção individual. |
| SUP · Supervisor | 3 | Mesmo limite por divisão, com seleção individual. |
| ADM · Administrador | 2 | Operações autorizadas na divisão. Contas fixas seguem o quadro do README. |
| MOD · Moderador | 1 | Moderação no setor Comunidade ou denúncias de produtos em Comercial. |
| USR · Usuário | 0 | Nenhuma ferramenta privilegiada. Pode existir vínculo interno sem ferramentas. |

**Administração** usa A1 a A7 como referência de senioridade. Comunidade permite moderação e acompanhamento de incidentes. Comercial permite denúncias e revisão de produtos. Confiança e segurança recebe contagens por idade. Segurança administrativa e Auditoria recebem o monitor. Economia e Atendimento aguardam ferramentas delegáveis. O financeiro permanece com o fundador.

**Desenvolvimento** usa D1 a D7 como referência de senioridade. As divisões são IA, Front-end, Back-end, Cibersegurança, Infraestrutura, Dados, Pesquisa, Qualidade e Integrações. Em teste, o limite atual é o laboratório. A produção não dá credenciais do servidor ao integrante.

| Patamar | Administração | Desenvolvimento |
| --- | --- | --- |
| 7 | Diretor administrativo | Diretor técnico |
| 6 | Subdiretor administrativo | Subdiretor técnico |
| 5 | Administrador-chefe | Desenvolvedor-chefe |
| 4 | Administrador sênior | Desenvolvedor sênior |
| 3 | Administrador pleno | Desenvolvedor pleno |
| 2 | Administrador júnior | Desenvolvedor júnior |
| 1 | Administrador em treinamento | Desenvolvedor em treinamento |

O campo de cargo aceita texto livre e oferece mais de 100 sugestões. Um cargo ou título escrito no perfil não concede acesso. O selo no fórum segue a classe efetiva e respeita anonimato e ocultação das insígnias.

## Regras de idade

| Grupo | Fórum e loja | Publicação e compras |
| --- | --- | --- |
| NV · sem confirmação | Bloqueados inclusive por link direto | Sem compra |
| K12 · até 12 | Bloqueados | Sem compra ou personagens |
| T13 · 13 a 15 | Leitura autenticada | Publicação autorizada e aprovação por compra em moedas |
| T16 · 16 a 17 | Leitura autenticada | Mesma proteção de T13 nas novas verificações |
| A18 · a partir de 18 | Conforme regras do serviço | Pagamentos em reais dependem do provedor e da disponibilidade |

A faixa anterior de 13 a 16 anos continua identificada separadamente, sem inventar a idade exata. A indicação anterior de 17 anos conserva autonomia para publicar. Uma assinatura, promoção ou simulação não substitui verificação de idade. O portal de idade tem um simulador isolado. A equipe com acesso a verificações vê totais por grupo e atividade das últimas 24 horas. O fundador também pode conferir a configuração e pausar novas tentativas. Não há edição manual nem upload de documentos para a equipe.

## Ordem de entrega

Cada tarefa tem uma condição de conclusão. **Ativo** significa que existe código executável. **Parcial** indica que o item ainda depende de trabalho. **Pendente** identifica uma entrega futura. **Externo** requer escolha ou configuração de fornecedor.

### 1 · Segurança e permissões

| ID | Estado | Entrega e critério de conclusão |
| --- | --- | --- |
| S01 | Ativo | Separar DEV, ADM e FND. Um DEV comum pode simular planos e não recebe denúncias, cupons ou financeiro. |
| S02 | Ativo | Convites, troca de função, prazo, suspensão e registro de motivos. Repetir um código ou salvar uma revisão antiga deve falhar. |
| S03 | Ativo | Restringir leituras e escritas de comunidade na API. Testar busca, imagens, links, arquivos, equipe, visitante, NV e K12. |
| S04 | Preparado · aguarda Yoti | Simulador e integração com respostas fictícias testados localmente. Confirmar cobertura e custos, testar o fluxo com o fornecedor e organizar revisão, exclusão e autorização familiar antes de abrir. Um erro deve manter o bloqueio. |
| S05 | Parcial | A equipe já usa confirmação por senha e autenticador, limites por integrante, pausas por serviço e histórico interno. Implementar auditoria externa e dupla aprovação antes de liberar operações em massa. |
| S06 | Pendente | Versionar a política comum para o aplicativo e o site. Repetir os testes de acesso por cliente. O aplicativo ainda não foi publicado. |

### 2 · Administração e comunidade

| ID | Estado | Entrega e critério de conclusão |
| --- | --- | --- |
| A01 | Parcial | Ampliar a análise de denúncias e recursos com pesquisa por identificador, revisão de sanção, desconexão de sessão e acesso mínimo por setor. Bloquear consulta livre de conversas. |
| A02 | Parcial | Equipe com cadastro e transferência. Criar catálogo editável de funções e divisões, paginação, recrutamento, advertências, grupos de testes e histórico por integrante. |
| A03 | Parcial · depende de S04 | Fórum com dúvidas, sugestões, reclamações, erros, dicas, imagem revisada e sete etapas de sugestão. Adicionar categorias editáveis, anúncios, enquetes, tópicos fixos, arquivos, bloqueios, restrições por categoria, XP e recursos exclusivos do fórum. |
| A04 | Parcial · depende de S05 | Versionar preços, cotas, franquias, modelos e benefícios dos planos. Exibir o impacto, testar sem alterar a carteira, aprovar e prever reversão. |
| A05 | Parcial | Manter saldo, emissões, gastos e repasses conciliados. Acrescentar alertas de duplicação e congelamento de operações com justificativa e recurso. |
| A06 | Pendente | Tickets por setor, avisos, eventos, notificações e revisão de idade. Filtrar destinatários e links pela mesma política da API. |

### 3 · Desenvolvimento

| ID | Estado | Entrega e critério de conclusão |
| --- | --- | --- |
| D01 | Parcial | Laboratório de planos, simulador de idade e métricas de reservas. Adicionar cenários isolados de falha de login, pagamento, compras e cota. |
| D02 | Externo | Conectar modelos um a um com limite por chamada, orçamento global, teto por plano e dispositivo, conciliação e desligamento individual. O chat atual é offline. |
| D03 | Pendente | Catálogo de modelos, provedores, versões de prompts, fallback e teste comparativo. Nunca enviar chaves ao navegador. |
| D04 | Parcial | Exibe vínculos de serviços, modelos e reservas. Falta monitorar erros, latência, custos, cache e armazenamento. Ensaiar restauração de cópias isoladas e reversão de versão. Substituir a manutenção geral por controles por serviço. |

### 4 · Comércio, anúncios e personagens

| ID | Estado | Entrega e critério de conclusão |
| --- | --- | --- |
| C01 | Parcial · depende de S04 | Revisão de produtos já disponível para contas elegíveis. Adicionar disputas, avaliações, comissão por categoria e revisão de vendedores. |
| C02 | Externo · depende de S05 | Validar pagamento, repasse e estorno. Uma confirmação repetida deve gerar um único lançamento. Não usar dinheiro real nesses testes. |
| C03 | Parcial | Planejador, propostas privadas, revisão do fundador, convites voluntários e controle de resgate. A seleção única foi testada com eventos fictícios. Faltam verificação externa, pagamentos, veiculação e confirmação real de atividades. |
| C04 | Pendente · depende de S04 e D02 | Alv Love com regras por idade, revisão de fichas e mundos públicos, recurso do criador e separação de conversas privadas. |

### 5 · Defesas por setor

| ID | Estado | Entrega e critério de conclusão |
| --- | --- | --- |
| R01 | Parcial | Medir posts e respostas por segundo, minuto e hora, pico por autor e semelhança de textos. Acompanhar falsos positivos antes de automatizar contenção. |
| R02 | Pendente | Ampliar a análise para cadastros, IA, moedas, lojas, denúncias, votos, tickets, armazenamento, equipe, personagens e notificações. Cada área deve poder ser isolada individualmente. |
| R03 | Pendente | Criar a central de incidentes com responsável, justificativa, duração e revisão. Separar tráfego excessivo, fraude econômica, acesso indevido, abuso de função, burla de cota e abuso coordenado. |
| R04 | Pendente | Avaliar a necessidade do índice interno de confiança de 0 a 1000. Antes de usar, medir erros e definir contestação e retenção. Sem venda de confiança, imunidade por plano ou banimento automático. |
| R05 | Pendente | Validar defesa de infraestrutura, limites de operações privilegiadas em lote, cópias isoladas e testes de recuperação. |

### Como interpretar o Anti-Raid

Os níveis 0 a 5 são indicadores do fórum. O monitor usa autores que publicaram no minuto como população observável, não o número de usuários online. A análise de semelhança usa até 60 textos recentes. O simulador usa os valores digitados e não altera a operação.

Amostras repetidas entre várias contas podem ir para revisão. O usuário pode continuar usando o chat. A nota isolada não impõe sanção. Antes de ampliar, comparar períodos de pico legítimo com incidentes confirmados e registrar quantas publicações retidas foram depois liberadas. Reservar uma escala separada de 0 a 4 para incidentes operacionais futuros.

**Fora da implantação atual** · Alvynera Corporation, cargos societários e poderes executivos. O projeto organiza trabalhos internos sem declarar uma empresa constituída.
