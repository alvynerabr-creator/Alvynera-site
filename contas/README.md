# Configuração da conta Alvynera

Visitantes podem usar o chat temporário offline e ver os limites de uso. Os planos, a campanha de apoio e o ranking do ALV Pulse exigem uma sessão ativa. A loja e o fórum exigem conta com idade verificada a partir de 13 anos. O GitHub Pages publica a interface. A API comercial usa o servidor da Alvynera. O serviço desta pasta oferece uma origem HTTPS própria para entrar pelo Google e navegar com a sessão ativa. Ele também entrega a mesma interface nessa origem e encaminha apenas os pedidos necessários à API. O domínio de entrada deve permanecer o mesmo nos retornos de verificação e de pagamento.

## Serviço de contas publicado

O Worker `alvynera-contas` já tem o banco de sessões e a chave de comunicação com a API. Para este ambiente, preserve `AUTH`, `ALV_ACCOUNT_ORIGIN` e `ALV_GATEWAY_SECRET`. As etapas de criação da infraestrutura abaixo só se aplicam a uma nova instalação.

1. Em [Clientes do Google](https://console.cloud.google.com/auth/clients), abra **Alvynera Web** e salve a URI de redirecionamento exata `https://alvynera-contas.alvynera-br.workers.dev/auth/google/return`.
2. Na Cloudflare, abra **Workers & Pages → alvynera-contas → Configurações → Variáveis e segredos**. Cadastre o ID em `GOOGLE_CLIENT_ID` e o segredo do cliente em `GOOGLE_CLIENT_SECRET` do tipo **Secret**. Publique as alterações.
3. Confira o [estado do login](https://alvynera-contas.alvynera-br.workers.dev/auth/ready). O campo `ready` confirma apenas a presença das configurações. Recarregue o site e teste com uma conta de teste autorizada no Google para confirmar que os valores e o retorno estão corretos.

## Antes de ativar

* Escolha um domínio HTTPS exclusivo para a Alvynera. Não compartilhe essa origem com outros aplicativos. O Worker de contas precisa de D1 e de um domínio ou rota que atenda a raiz e todos os caminhos. Não use a origem do catálogo como origem de contas.
* Mantenha os segredos no painel do servidor correspondente. Não os grave no GitHub, na interface ou em capturas de tela. Desabilite a gravação de cookies, cabeçalhos privados, query strings e corpos de requisição nos logs. Mantenha uma política de expiração e limpeza das sessões.
* O perfil local e as conversas pertencem ao navegador e à origem onde foram criados. A migração de históricos e de contas antigas não é automática. Não associe uma identidade anterior apenas por correspondência de e-mail.

## Login e proteção da conta

Consulte o [guia de acesso](ACESSO.md) antes de publicar o serviço de contas. Aplique o arquivo `schema.sql` no D1 das sessões. Publique juntos `gateway.mjs`, `access.mjs`, `access-ui.mjs`, `contacts.mjs`, `mail.mjs` e `qr.mjs`.

## Login com Google

O cadastro tem três partes. O Google confirma a identidade, o Worker de contas mantém a sessão e a API da Alvynera confere as permissões. O botão **Entrar com Google** permanece inativo enquanto a API não recebe a configuração do servidor de contas.

### 1. Preencha a tela Criar branding

No [Google Auth Platform](https://console.cloud.google.com/auth/branding), confira se está no projeto da Alvynera.

| Campo | O que preencher |
| --- | --- |
| Nome do app | Alvynera |
| E-mail para suporte do usuário | Selecione a caixa oficial da Alvynera que recebe mensagens de suporte. Esse endereço pode aparecer para o público. |
| Público | Externo, para aceitar contas Google fora da sua organização |
| Dados de contato | Uma caixa monitorada pela equipe para os avisos do Google |
| Concluir | Leia a política. Se concordar, confirme e clique em Continuar e em Criar. |

Em [Público](https://console.cloud.google.com/auth/audience), mantenha o app em teste e adicione a conta oficial e a segunda conta de teste em **Usuários de teste**. Antes do lançamento, revise os domínios, os links públicos de privacidade e suporte, os requisitos de verificação do Google e a mudança de status do app. A lista do Google não substitui a autorização de equipe da Alvynera.

Em [Acesso a dados](https://console.cloud.google.com/auth/scopes), escolha somente `openid` e `https://www.googleapis.com/auth/userinfo.email`. O Worker envia `openid email`. O usuário seleciona uma conta no Google e permite a identificação e a confirmação do e-mail. A Alvynera recebe o identificador estável `sub` e o e-mail verificado. Não há permissão de leitura de Gmail ou Drive. Nome e foto podem ser editados no perfil. A verificação de idade é uma etapa independente. A opção de lembrar a sessão fica desmarcada por padrão.

### 2. Prepare a origem de contas

1. Na Cloudflare, crie um banco D1 chamado `alvynera-sessoes`. Abra o console desse banco e execute os comandos de [schema.sql](schema.sql). Use um banco separado do banco da loja.
2. Em **Workers e Pages**, crie o Worker `alvynera-contas`. Use [gateway.mjs](gateway.mjs) como módulo principal e mantenha os sete módulos auxiliares na mesma pasta. Em **Bindings**, adicione o D1 criado com o nome exato `AUTH`.
3. Vincule um domínio HTTPS que você controla, por exemplo `contas.seudominio.com`. O Worker deve atender todos os caminhos nesse endereço. Em `ALV_ACCOUNT_ORIGIN` use a origem completa, por exemplo `https://contas.seudominio.com`, sem barra no final. Substitua o exemplo pelo seu domínio real em todos os passos. Se ainda não tem esse endereço, você pode concluir o branding e deixar o retorno para depois.
4. O [modelo do Wrangler](wrangler.example.toml) é uma alternativa para quem publica por terminal. Não coloque os segredos no arquivo.

### 3. Gere o ID e o secret

Abra [Clientes](https://console.cloud.google.com/auth/clients) e clique em **Criar cliente**. No seletor **Tipo de aplicativo**, acima do nome, escolha **Aplicativo da Web**. Depois, dê o nome **Alvynera Web**. Se aparecerem os campos de pacote e SHA-1, o tipo Android ainda está selecionado. Deixe a opção de agente de IA desmarcada para o login de pessoas. Deixe **Origens JavaScript autorizadas** em branco para este fluxo de servidor. Em **URIs de redirecionamento autorizados**, use sua origem de contas seguida de `/auth/google/return`.

Exemplo com domínio fictício

```text
https://contas.seudominio.com/auth/google/return
```

O endereço precisa coincidir exatamente com o que o Worker envia, inclusive letras, caminho e ausência da barra final. O GitHub Pages e o endereço da API não atendem essa rota. Clique em **Criar**. Copie imediatamente o ID do cliente e o segredo do cliente para um gerenciador de senhas. Se perdeu o segredo, gere um novo no cliente, atualize o Worker, teste e desative o antigo. Nunca envie o segredo em conversas, capturas ou commits.

### 4. Configure os dois servidores

No Worker de contas, abra **Configurações → Variáveis e segredos**. Na API, use as variáveis privadas da hospedagem do projeto Alvynera. Os campos de segredo precisam ser do tipo **Secret**.

| Nome | Worker de contas | API da Alvynera |
| --- | --- | --- |
| `GOOGLE_CLIENT_ID` | ID do cliente web | Deixar vazio |
| `ALV_AUTH_KEY` | Segredo independente e permanente de 32 bytes em base64url | Deixar vazio |
| `GOOGLE_CLIENT_SECRET` | Segredo criado pelo Google | Deixar vazio |
| `ALV_ACCOUNT_ORIGIN` | Origem HTTPS real | A mesma origem |
| `ALV_GATEWAY_SECRET` | Segredo aleatório próprio | O mesmo segredo próprio |

O segredo compartilhado entre servidores é independente do segredo do Google. Pelo celular, use a [página de configuração](https://alvynerabr-creator.github.io/Alvynera-site/contas/configurar.html). Ela monta a URI e permite gerar a chave interna localmente. Cole a chave gerada apenas nos dois campos `ALV_GATEWAY_SECRET`. Nunca digite um segredo nessa página.

No computador, também é possível gerar os 32 bytes aleatórios em base64url com Node. Guarde o valor em local privado.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Em uma instalação nova, configure o domínio de contas na API e publique os dois serviços. Abra a Alvynera, toque em **Entrar → Entrar com Google**, escolha a conta e confira a etapa `/auth/continuar`. No primeiro acesso, crie seu perfil e sua senha no domínio de contas. Continue a navegação nesse domínio. O GitHub Pages não compartilha esse cookie. Teste atualizar a página e sair. A sessão temporária dura até 12 horas. Com **Manter o login neste navegador**, a sessão se renova com o uso e expira após 365 dias sem renovação. Sessões antigas conservam o prazo original. Ao atualizar, crie primeiro a tabela `session_tokens` de [schema.sql](schema.sql), publique a API com suporte a sessões renováveis e só então atualize o Worker de contas.

### 5. Vincule a equipe depois de testar o login

Faça o primeiro login com a conta oficial. No console privado do D1 de sessões, substitua o endereço de exemplo e confira a identidade que acabou de entrar.

```sql
SELECT DISTINCT sub FROM logins
WHERE email = lower('conta-oficial@exemplo.invalid')
  AND expires > unixepoch() * 1000
```

Mantenha o identificador como texto, sem o prefixo `g_`. Guarde os pares somente na configuração privada da API. Use contas distintas para funções fixas. Ative a verificação em duas etapas no provedor de login.

| Função fixa | Variáveis privadas da API | Ações |
| --- | --- | --- |
| Fundador | `ALV_FOUNDER_EMAIL` e `ALV_FOUNDER_SUB` | Gerencia equipe, auditoria, orçamento, financeiro, manutenção e demais ferramentas disponíveis. |
| Desenvolvedor | `ALV_DEVELOPER_EMAIL` e `ALV_DEVELOPER_SUB` | Indicadores técnicos e laboratório de planos. |
| Administrador | `ALV_ADMIN_EMAIL` e `ALV_ADMIN_SUB` | Modera fórum e analisa produtos e denúncias com a idade exigida. |

A sessão deve corresponder aos dois valores. A ordem de resolução para um par duplicado é FND, DEV e ADM. Em **Minha conta**, abra o painel da sua função. Se você tem acesso ao laboratório, selecione **Modelos e testes** ou **Testes de planos** e toque em **Abrir simulador** para comparar planos. O simulador não altera saldos, cotas ou assinaturas. Para retirar uma função fixa, remova todos os pares referentes à conta na API, reaplique a configuração e encerre as sessões.

Para os demais integrantes, utilize os convites, os prazos e a suspensão do portal. Consulte o [plano de trabalho e a matriz de acesso](PLANO.md). O portal não dá acesso à caixa de e-mail, às senhas ou ao histórico de conversas privadas.

### Se o acesso falhar

- `redirect_uri_mismatch` indica que a URI do cliente diverge do retorno. Confira o subdomínio, o protocolo, o caminho e a barra final.
- Se o botão continuar desativado, confira a origem e a chave compartilhada na API. Um erro 503 no Worker pode indicar vínculo D1 ou variável ausente.
- Se o Google voltar sem abrir o perfil, confira os cookies no domínio de contas, o cliente web, o vínculo `AUTH` e se a chave compartilhada é idêntica nos dois servidores. Não envie URLs com códigos de login.
- Se o perfil abrir sem o painel, verifique os dois campos da função na API e entre de novo. A confirmação do Google não libera compras nem substitui a verificação de idade.

Documentação oficial do [consentimento Google](https://developers.google.com/workspace/guides/configure-oauth-consent), [cliente OAuth](https://support.google.com/cloud/answer/15549257), [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [D1](https://developers.cloudflare.com/d1/get-started/) e [segredos do Worker](https://developers.cloudflare.com/workers/configuration/secrets/).

## Moedas e insígnias

A carteira começa em zero. O saldo e os registros anteriores permanecem disponíveis. Veja [Campanhas e carteira](#campanhas-e-carteira) para as regras atuais.

A primeira edição tem quatro imagens. O Atlas exige nível VII nas nove trilhas originais, incluindo a de apoio financeiro. As contagens de prompts, favoritos e cápsulas são locais. Em **Perfil → Insígnias**, sincronize as contagens antes de trocar de aparelho. Dados de moedas, produtos, convites e apoios vêm do servidor. As insígnias obtidas são guardadas por conta, independentemente de atualizações no catálogo. A exclusão da conta remove a coleção.


## Verificação de idade

A integração da Yoti está preparada e a verificação real começa desligada. Em **Minha conta → Verificação de idade**, o usuário vê a disponibilidade e pode consultar uma tentativa iniciada. A equipe autorizada pode testar as regras no [simulador de idade](https://alvynera-contas.alvynera-br.workers.dev/#idade), sem alterar cadastros, gastar créditos ou abrir a câmera.

O [guia da Yoti](IDADE.md) explica o cadastro, os limites, as faixas, a validação e a pausa. Nenhum resultado enviado pelo navegador ou por uma notificação aprova uma conta.

## Financeiro

A API usa uma página de pagamento hospedada pela Stripe. Pix e cartão dependem da conta, do método habilitado e da elegibilidade da operação. Preços são definidos no servidor em centavos. Aportes, pedidos e movimentos em moedas têm registros separados.

* Configure o webhook na origem da API comercial, no caminho `/api/stripe`, para `checkout.session.completed` e `checkout.session.async_payment_succeeded`. A API valida a assinatura e confere a sessão com a Stripe. A tela de pedidos também permite consultar manualmente o pagamento.
* Segredos exclusivos da API comercial são `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET`. A cobrança fica desligada enquanto `STRIPE_ENABLE` for diferente de `yes`. O registro financeiro aceita apenas confirmações de produção. Os testes locais usam dublês sem acesso à rede.
* Antes de operar com dinheiro, valide em ambiente separado toda a conciliação com o provedor, inclusive pedidos simultâneos, reembolsos, contestações e pagamentos tardios. Os pedidos de reembolso integral passam pela fila administrativa e pela confirmação da Stripe. Repasses a criadores e estornos parciais ainda não estão automatizados. O painel mostra receita bruta confirmada. Moedas de teste não permitem saque. A campanha de 30 segundos é interna.
* O catálogo de demonstração contém materiais distribuídos com a interface. Para vender arquivos exclusivos em produção, mantenha o conteúdo pago em armazenamento privado, como no envio de produtos para análise.

## Testes

Execute `node contas/test.mjs` com Node 24 no repositório. O teste usa um Google simulado, dados temporários e SQLite em memória. Nenhum segredo real é necessário.

Para conferir a proteção local, abra **Configurações da conta → Segurança → Proteger meus dados**, crie uma senha exclusiva, use **Bloquear agora** e recarregue a página. A senha local nunca deve ser a senha do Google. A cópia JSON exportada não é criptografada. O código de armazenamento está em [vault.js](../vault.js).



## Central e administração

Aplique novamente o arquivo de estrutura do banco de sessões antes de usar a versão 0.7. Ele cria a tabela de histórico de aparelhos sem apagar sessões. As alterações do banco da loja são aplicadas pela hospedagem da API.

* A Biblioteca separa perfis por conta e mantém a memória desligada até o usuário ativá-la. O modo temporário ignora memórias. O modo visitante atual não abre dados antigos salvos no navegador. Faça um backup com senha ao trocar de endereço ou aparelho.
* O envio e a importação de cópias são manuais. Não há compartilhamento automático de históricos. Uma cópia online por conta verificada é mantida, com limite de 12 MB. Memórias importadas começam pausadas. A senha da cópia não é enviada à loja.
* No portal da equipe, o fundador pode registrar custos, definir limites de reserva de API por modelo, encerrar cupons em circulação, aplicar manutenção e revisar solicitações. O valor após despesas depende dos gastos lançados. As APIs de inferência permanecem offline. Antes de conectá-las, use a reserva atômica de custo no servidor e concilie o valor efetivo após cada chamada.
* A carteira exige login. As permissões para participar de campanhas e para fazer compras são verificadas separadamente.
* Reembolsos confirmados saem da receita e do ranking. Não há cobrança ativa nesta versão. Teste a integração real em ambiente apropriado antes de aceitar valores. A moderação dos personagens entrará em outra etapa.

## Versão 0.8

O catálogo de molduras aceita três canais separados. A compra avulsa exige o meio indicado na tela. A moldura vinculada à assinatura fica disponível apenas no plano correspondente e pelo período em vigor. A foto usada na prévia permanece local e é descartada ao sair da prévia. O servidor salva somente a chave da moldura selecionada em cada conta.

O botão em **Cota de uso** executa uma simulação opcional de 30 segundos para adultos verificados. O ponto de demonstração é fictício e acrescentado apenas ao simulador do chat naquele dia, pelo horário de Brasília. Ele não gera moedas, renda ou saldo de loja. Pular preserva a cota. O registro em `quota_entries` aceita uma confirmação por conta por dia. O cronômetro da demonstração não comprova a exibição de publicidade paga.

Antes de ativar uma campanha comercial, confirme o acesso do titular ao [Ad Manager](https://support.google.com/admanager/answer/7084151?hl=pt-BR), a elegibilidade do site e as [regras de recompensa](https://support.google.com/admanager/answer/7496282?hl=pt-BR). Use o [fluxo de verificação do Google para web](https://support.google.com/admanager/answer/9116812?hl=en), valide a confirmação pelo provedor no servidor, vincule-a à conta e registre uma única concessão por transação. Teste confirmações inválidas, expiradas, duplicadas e trocadas entre contas. Defina o valor comercial apenas depois de validar os custos. O endpoint de simulação nunca deve conceder crédito comercial.

## Versão 0.9

[Títulos](https://alvynerabr-creator.github.io/Alvynera-site/#titulos) e [conquistas](https://alvynerabr-creator.github.io/Alvynera-site/#conquistas) compartilham o catálogo de regras em `rewards.js`. São nove categorias com sete níveis cada. A tela de cada categoria indica os níveis que liberam um título.

O aparelho registra o maior número de prompts pessoais, favoritos e cápsulas guardados ao mesmo tempo. Esses três contadores ficam no perfil local até o usuário sincronizar as contagens das insígnias. Desde a versão 0.10 os dois títulos iniciais exigem login. Uma conta conectada também pode selecionar um título validado no servidor. Títulos obtidos com conteúdo local ficam no aparelho e não concedem benefícios, moedas ou posições no ranking.

O servidor calcula o progresso de moedas ganhas, missões resgatadas, presença, indicações válidas, produtos aprovados e apoio confirmado. Uma compra em moedas não apaga o histórico de moedas ganhas. O ranking considera somente apoios em reais confirmados com apelido público, até a 20ª posição. Apoios anônimos contam para a meta e o progresso particular, sem afetar a posição pública. O título na tabela acompanha a posição atual. Estornos confirmados deixam de contar.

## Versão 0.10

A área pública oferece chat temporário com texto e informações da cota. Os links de planos e apoio exigem login. A opção Entrar e os links privados levam a #entrar quando a sessão está ausente. O login real depende da configuração do provedor Google. O visitante pode guardar o idioma e um código de indicação. A aplicação não abre o banco de conversas nem salva rascunhos ou personalização nesse modo. Dados legados de visitantes ficam intactos e não são associados a uma conta.

A simulação limita o visitante a pedidos de até 12 pontos no Pulse. O plano grátis com conta mantém 60 pontos diários. As mensagens offline não geram débito. Antes de conectar a IA, o servidor de inferência deve calcular o custo e controlar a cota diária acumulada também para visitantes. A estimativa no navegador serve apenas para orientar o uso.

* A Biblioteca reúne prompts, arquivos, favoritos, memórias e comparação dos modelos.
* O Perfil reúne identificação, família, conquistas, insígnias, títulos, molduras e segurança.
* Financeiro reúne pagamentos, moedas, indicações, planos e cota de uso.
* Configurações reúne preferências, privacidade, aparência, dados e histórico, notificações e ajuda.
* A Loja concentra o catálogo e a publicação de produtos das contas autorizadas.

## Versão 0.12

### Fórum e privacidade

O [fórum](https://alvynerabr-creator.github.io/Alvynera-site/#forum) recebe perguntas, sugestões, reclamações, erros e dicas sobre a Alvynera. A leitura, a busca, os perfis do fórum e as imagens exigem uma sessão válida e idade verificada de 13 anos ou mais. Publicar e responder também dependem da autorização da conta. O grupo T16 usa as proteções de adolescente. Uma confirmação anterior de 17 anos mantém a publicação independente. As compras em moedas de 13 a 17 anos exigem autorização do responsável. Apelidos personalizados só ficam disponíveis para adultos.

Cada conta pode criar cinco tópicos e vinte respostas em 24 horas. Não há recompensa em moedas por postagem. Um tópico pode ter uma imagem JPEG, PNG ou WebP de até 8 MB. O navegador reduz a imagem para até 1.600 pixels por lado e envia um JPEG de até 1 MB. Descreva a imagem para leitores de tela. Enquanto o tópico aguarda revisão, só o autor e a equipe podem ver seu conteúdo. A equipe revisa imagens e denúncias em **Fórum → Moderação**. Outro membro da equipe precisa avaliar o próprio envio do moderador.

Em **Configurações → Privacidade**, **Ocultar tudo** fecha o perfil, esconde a autoria de tópicos e respostas, esconde insígnias e remove a conta do ranking público. Os mesmos cinco controles podem ser escolhidos individualmente. Salvar altera o identificador de perfil e invalida os links antigos. A configuração não remove informações pessoais que alguém incluiu no texto ou na imagem. As publicações anônimas na origem continuam anônimas quando as opções são alteradas. A conta permanece associada internamente para moderação. A opção do ranking mantém o total arrecadado e permite restaurar os apelidos de apoios anteriormente públicos. Novos apoios enviados com a opção ativa ficam sem apelido.

Use o [gateway.mjs](gateway.mjs) atualizado na origem de contas. Ele encaminha os filtros de busca e os identificadores de tópicos, imagens e perfis para a API.

## Campanhas e carteira

Abra [Financeiro](https://alvynerabr-creator.github.io/Alvynera-site/#financeiro) após entrar na conta. Moedas são de uso interno, sem saque nem troca por dinheiro. O mesmo extrato reúne as movimentações em moedas e os pedidos em reais, em horário de Brasília. O filtro permite ver somente as entradas, as saídas ou os pagamentos em reais. Os antigos atalhos de moedas, planos e campanhas abrem o painel correspondente no Financeiro.

| Ação | Condição | Resultado |
| --- | --- | --- |
| Assistir à prévia interna | A partir de 16 anos confirmados, e-mail e telefone verificados, navegador elegível | 1 ponto de teste para o chat por dia, sem moedas. Pular mantém a cota. |
| Anúncio patrocinado | Mesmos requisitos, campanha financiada e conclusão confirmada pelo servidor | Recompensa em moedas conforme o convite, sem exigir 2FA |
| Missão ou pesquisa | 18 anos ou mais, mesmos contatos, 2FA, identidade e cartão verificados, vaga e conclusão confirmada | Recompensa em moedas conforme o convite |
| Visitas, convites e uso do chat | Inclui prompts, contextos e sequências de dias | Sem moedas. A progressão da cota gratuita é independente. |
| Cupom anterior | Ainda válido, dentro do limite e sem uso pela mesma conta | Mantém o valor original. Emissão de novos cupons suspensa. |

A carteira exibe o tempo estimado e a recompensa do convite. A verba comercial fica na conta de quem contratou a campanha. A assinatura Business é exigida de quem contrata missões e pesquisas. A pessoa convidada participa gratuitamente.

As campanhas pagas estão desativadas. A carteira só mostra o botão de recebimento quando houver confirmação válida. Não há coleta de cartão ou documento na carteira. A faixa antiga de 13 a 16 anos não comprova a idade mínima de 16. Novas verificações etárias estão indisponíveis.

### Como planejar e analisar

1. Em **Explorar → Financeiro → Campanhas**, escolha o formato. Para missões e pesquisas, o servidor verifica a assinatura Business e recomenda vagas conforme o orçamento e os minutos por pessoa. O prazo da campanha é informado em dias. Se a verba for insuficiente, ajuste a quantidade de vagas ou o orçamento. O sistema informa o total necessário antes de qualquer alteração. A estimativa não garante respostas.
2. Salvar não gera cobrança. A área **Minhas propostas** permite editar, arquivar e enviar propostas. O envio exige conta adulta, e-mail e telefone confirmados, autenticador e navegador principal. A equipe não aprova uma proposta própria.
3. A assinatura e cada campanha têm pedidos separados. Quando disponível, o checkout da campanha só abre após aprovação e verificação do público elegível. O servidor confirma o pagamento antes da seleção. Não há renovação automática.
4. Na carteira, **Preferências de convites** permite adesão por 30 dias no navegador principal, com uma inscrição por conta e por navegador. É possível interromper novos convites. Missões e pesquisas exigem a confirmação de identidade e cartão. Um convite mostra a marca, a recompensa e o prazo antes da decisão. Recusar mantém a cota. Aceitar não gera moedas.
5. A seleção considera apenas inscrições vigentes existentes até o envio da proposta. Quando houver financiamento confirmado, a seleção aleatória será feita uma única vez. O patrocinador fica de fora. Não há reposição automática nem divulgação da lista de participantes à empresa. O painel informa totais de convites e resgates.

### Integrações ainda pendentes

1. Integrar verificação de idade, identidade e cartão por serviço autorizado, sem receber imagens ou números no chat. As verificações anteriores de idade permanecem válidas.
2. Validar o contrato de publicidade, a permissão de uso das moedas no marketplace e as condições para adolescentes. Manter a prévia separada da publicidade real.
3. Configurar preços Business, validar o checkout e conectar criativos, entrega e confirmação da atividade. Só aceitar resultados autenticados no servidor, vinculados à proposta, conta e comprovante corretos. Não aceitar valores de recompensa informados pelo cliente.
4. Testar a carga, conciliação, expiração, estorno e repetição de eventos com o fornecedor antes de habilitar qualquer cobrança.

Nas vendas de produtos enviados a partir da versão 0.12, a loja retira 10% do preço em moedas de circulação, arredondando a retenção para baixo. Um produto de 150 moedas credita 135 ao vendedor. O desconto não incide sobre envios anteriores. Saldos, preços de assinaturas e itens já comprados foram preservados.

A área de administração do fundador diferencia emissão, transferência ao vendedor, retirada de moedas e variação líquida dos últimos 30 dias. Essa medição não representa receita em reais. A avaliação de margem exige custos de uso e pagamentos confirmados.

### Proteções da versão 0.13

A API confere o início e o vencimento da sessão. Os limites são de 64 KiB para os pedidos JSON comuns, 5 MiB por produto e até 12.600.000 bytes para a solicitação de cópia de segurança. A API confere os bytes recebidos antes de interpretar os dados. Envio acima do limite retorna 413. Formato incompatível retorna 415.

Ao publicar o serviço de contas, use o [gateway.mjs](gateway.mjs) atualizado. Ele exige uma sessão para encaminhar alterações à carteira, protege a revogação de dispositivos e restringe a API de contas à própria origem quando o navegador informa a origem da requisição. O retorno do Google continua permitido por navegação direta. Para testar sem credenciais reais, rode `node contas/test.mjs` no Node 24 a partir da raiz do repositório.

## Versão 0.14 · Cotas e proteção de gastos

### Uma cota gratuita por navegador

No primeiro login válido, o Worker gera um identificador aleatório em um cookie seguro, inacessível a scripts, renovado com a sessão por até 365 dias. A sessão depende dele. A API recebe apenas um resumo do identificador por um cabeçalho criado pelo servidor de contas. Atualize o `gateway.mjs` antes de testar e faça novo login. Contas existentes podem precisar de nova autenticação.

* A primeira conta grátis elegível que entrar no site fica com a cota grátis daquele navegador. Uma segunda conta continua com acesso ao perfil e ao suporte. A cota de IA, os extras e as simulações de anúncio ficam bloqueados para ela nesse navegador.
* Contas com assinatura ativa têm cota própria. Quando uma assinatura termina, a regra gratuita volta a valer. Usar a mesma conta em outro dispositivo mantém o consumo do dia.
* Em **Financeiro → Cota de uso → Pedir revisão**, a pessoa explica o engano. A equipe de desenvolvimento pode corrigir o vínculo com registro no histórico. A transferência preserva os pontos gratuitos já gastos no navegador durante o dia. Nenhuma conversa, moeda ou identificação da outra pessoa acompanha a transferência.
* O controle identifica o perfil do navegador. Trocar de navegador ou apagar os cookies pode resultar em um novo identificador. Não é uma identificação física nem prova de identidade. Pessoas em uma rede compartilhada não são vinculadas por IP.
* A exclusão da conta remove o vínculo. A limpeza de vínculos inativos há mais de 180 dias é gradual, durante novos vínculos. Os registros técnicos dos pedidos não guardam o texto e passam por limpeza gradual após 30 dias de uso. Despesas e extratos seguem seus próprios prazos.

### Antes de conectar uma IA

A lista de provedores está vazia. Toda mensagem do simulador permanece local. A rota de IA aceita apenas sessões válidas e contas elegíveis. Visitantes continuam na simulação local. O servidor verifica o modelo, o modo de raciocínio, os pontos do pedido, o plano, o vínculo e a disponibilidade de saldo. Anexos permanecem fora da rota até existir medição de custo por formato.

Em **Painel do fundador → Economia**, configure o **Limite diário de IA** para os três modelos juntos e o **Orçamento mensal de API** de cada modelo. Qualquer limite aplicável em zero bloqueia chamadas. Foram adotadas até seis reservas por minuto por conta e, para contas gratuitas, por navegador. A reserva usa um identificador único, desconta cota e reserva o custo máximo antes da chamada externa. A resposta incerta permanece reservada para conciliação, sem repetição automática.

Para cada integração futura, defina os planos habilitados, confira o preço máximo incluindo raciocínio e conversão para reais, imponha o teto de saída no provedor e configure limites também no serviço contratado. Faça a conciliação de reservas com as cobranças reais antes do lançamento. Os testes com provedor simulado não validam faturamento real, login de produção nem a integração Android.
