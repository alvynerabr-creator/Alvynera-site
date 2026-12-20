# Configuração da conta Alvynera

A loja e o chat funcionam como visitante enquanto o acesso externo estiver desligado. O GitHub Pages publica a interface. A API comercial usa o servidor da Alvynera. O serviço desta pasta oferece uma origem HTTPS própria para entrar pelo Google e navegar com a sessão ativa. Ele também entrega a mesma interface nessa origem e encaminha apenas os pedidos necessários à API. O domínio de entrada deve permanecer o mesmo nos retornos de verificação e de pagamento.

## Antes de ativar

* Escolha um domínio HTTPS exclusivo para a Alvynera. Não compartilhe essa origem com outros aplicativos. O Worker de contas precisa de D1 e de um domínio ou rota que atenda a raiz e todos os caminhos. Não use a origem do catálogo como origem de contas.
* Mantenha os segredos no painel do servidor correspondente. Não os grave no GitHub, na interface ou em capturas de tela. Desabilite a gravação de cookies, cabeçalhos privados, query strings e corpos de requisição nos logs. Mantenha uma política de expiração e limpeza das sessões.
* O perfil local e as conversas pertencem ao navegador e à origem onde foram criados. A migração de históricos e de contas antigas não é automática. Não associe uma identidade anterior apenas por correspondência de e-mail.

## Google

1. No serviço de contas, crie o banco D1 de sessões, execute `schema.sql` e use o vínculo `AUTH`. O arquivo `wrangler.example.toml` é um modelo. Configure o domínio na Cloudflare e publique `gateway.mjs` como Worker na raiz desse domínio. Use o painel para definir segredos.
2. No Google, crie um cliente OAuth para aplicativo web. Cadastre exatamente a URL de retorno do domínio escolhido, com o caminho `/auth/google/return`. Os escopos são `openid email`.
3. No Worker de contas, defina `GOOGLE_CLIENT_ID`, o segredo `GOOGLE_CLIENT_SECRET`, `ALV_ACCOUNT_ORIGIN` e o segredo `ALV_GATEWAY_SECRET`. Gere o último com um gerenciador de segredos, com pelo menos 32 bytes aleatórios em base64url. A origem inclui https e não tem barra no final.
4. Na API da Alvynera, configure a mesma origem `ALV_ACCOUNT_ORIGIN` e o mesmo segredo `ALV_GATEWAY_SECRET`. Apenas após essa etapa aparece o acesso do Google habilitado. A API identifica o usuário pelo identificador Google validado. Para o administrador, defina na API tanto `ALV_ADMIN_EMAIL` quanto `ALV_ADMIN_SUB`, o identificador estável da conta Google confirmada. Guarde os dois em configuração privada.
5. Teste o retorno e a saída em dois aparelhos. A sessão normal usa um cookie de sessão com expiração no servidor após 12 horas. A opção de lembrar o acesso vale até 30 dias. Para voltar sem trocar de origem, abra o domínio de contas. A verificação em duas etapas é gerenciada no Google. Apple e Microsoft estão reservados na interface.

## Verificação de idade

O adaptador do fornecedor escolhido precisa atender ao contrato abaixo. Configure na API `ALV_AGE_API` e `ALV_AGE_PAGE` com as origens HTTPS do adaptador e da página de verificação. Use `ALV_AGE_KEY` como segredo de servidor. Deixe sem configurar enquanto o fornecedor não for escolhido.

* A API envia `POST /checks` com `return_url`. O adaptador retorna `id` aleatório e único, com 8 a 150 caracteres alfanuméricos, traço ou sublinhado, e `url` HTTPS para a sessão hospedada. A página de verificação deve estar na origem autorizada.
* Ao voltar, a pessoa toca em **Conferir resultado**. A API consulta `GET /checks/{id}` com a chave do servidor. Os dois pedidos usam `Authorization: Bearer`. Somente a confirmação de mesmo `id`, `status` igual a `verified` e `band` válida libera a faixa. O código de consulta é descartado na confirmação.
* Os valores de `band` são `child` até 12 anos, `teen` de 13 a 16, `seventeen` para 17 e `adult` a partir de 18. Não converta uma estimativa incerta em permissão de adulto. Defina com o fornecedor um procedimento de revisão, alternativas e tratamento de dados antes de ativar. A interface da Alvynera não pede câmera e a API não solicita imagens.

## Financeiro

A API usa uma página de pagamento hospedada pela Stripe. Pix e cartão dependem da conta, do método habilitado e da elegibilidade da operação. Preços são definidos no servidor em centavos. Aportes, pedidos e movimentos em moedas têm registros separados.

* Configure o webhook na origem da API comercial, no caminho `/api/stripe`, para `checkout.session.completed` e `checkout.session.async_payment_succeeded`. A API valida a assinatura e confere a sessão com a Stripe. A tela de pedidos também permite consultar manualmente o pagamento.
* Segredos exclusivos da API comercial são `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET`. A cobrança fica desligada enquanto `STRIPE_ENABLE` for diferente de `yes`. O registro financeiro aceita apenas confirmações de produção. Os testes locais usam dublês sem acesso à rede.
* Antes de operar com dinheiro, valide em ambiente separado toda a conciliação com o provedor, inclusive pedidos simultâneos, reembolsos, contestações e pagamentos tardios. Os pedidos de reembolso integral passam pela fila administrativa e pela confirmação da Stripe. Repasses a criadores e estornos parciais ainda não estão automatizados. O painel mostra receita bruta confirmada. Moedas de teste não permitem saque. A campanha de 30 segundos é interna.
* O catálogo de demonstração contém materiais distribuídos com a interface. Para vender arquivos exclusivos em produção, mantenha o conteúdo pago em armazenamento privado, como no envio de produtos para análise.

## Testes

Execute `node contas/test.mjs` com Node 24 no repositório. O teste usa um Google simulado, dados temporários e SQLite em memória. Nenhum segredo real é necessário.

Para conferir a proteção local, abra **Minha conta → Proteger meus dados**, crie uma senha exclusiva, use **Bloquear agora** e recarregue a página. A senha local nunca deve ser a senha do Google. A cópia JSON exportada não é criptografada. O código de armazenamento está em [vault.js](../vault.js).



## Central e administração

Aplique novamente o arquivo de estrutura do banco de sessões antes de usar a versão 0.7. Ele cria a tabela de histórico de aparelhos sem apagar sessões. As alterações do banco da loja são aplicadas pela hospedagem da API.

* A Biblioteca separa perfis por conta e mantém a memória desligada até o usuário ativá-la. O modo temporário ignora memórias. O modo visitante atual não abre dados antigos salvos no navegador. Faça um backup com senha ao trocar de endereço ou aparelho.
* O envio e a importação de cópias são manuais. Não há compartilhamento automático de históricos. Uma cópia online por conta verificada é mantida, com limite de 12 MB. Memórias importadas começam pausadas. A senha da cópia não é enviada à loja.
* No painel administrativo, a conta administradora pode registrar custos, definir limites de reserva de API por modelo, gerenciar cupons, aplicar manutenção e revisar solicitações. O valor após despesas depende dos gastos lançados. As APIs de inferência permanecem offline. Antes de conectá-las, use a reserva atômica de custo no servidor e concilie o valor efetivo após cada chamada.
* Login e idade verificada são necessários para usar a carteira. As missões de conteúdo local registram o tipo da ação no servidor sem transferir os textos. Não atribua valor de saque às moedas. Essa validação não comprova que a pessoa realizou o trabalho ou que duas contas são de pessoas distintas.
* Reembolsos confirmados saem da receita e do ranking. Não há cobrança ativa nesta versão. Teste a integração real em ambiente apropriado antes de aceitar valores. A moderação dos personagens entrará em outra etapa.

## Versão 0.8

O catálogo de molduras aceita três canais separados. A compra avulsa exige o meio indicado na tela. A moldura vinculada à assinatura fica disponível apenas no plano correspondente e pelo período em vigor. A foto usada na prévia permanece local e é descartada ao sair da prévia. O servidor salva somente a chave da moldura selecionada em cada conta.

O botão em **Cota de uso** executa uma simulação opcional de 30 segundos para adultos verificados. O ponto de demonstração é fictício e acrescentado apenas ao simulador do chat naquele dia, pelo horário de Brasília. Ele não gera moedas, renda ou saldo de loja. Pular preserva a cota. O registro em `quota_entries` aceita uma confirmação por conta por dia. O cronômetro da demonstração não comprova a exibição de publicidade paga.

Antes de ativar uma campanha comercial, confirme o acesso do titular ao [Ad Manager](https://support.google.com/admanager/answer/7084151?hl=pt-BR), a elegibilidade do site e as [regras de recompensa](https://support.google.com/admanager/answer/7496282?hl=pt-BR). Use o [fluxo de verificação do Google para web](https://support.google.com/admanager/answer/9116812?hl=en), valide a confirmação pelo provedor no servidor, vincule-a à conta e registre uma única concessão por transação. Teste confirmações inválidas, expiradas, duplicadas e trocadas entre contas. Defina o valor comercial apenas depois de validar os custos. O endpoint de simulação nunca deve conceder crédito comercial.

## Versão 0.9

[Títulos](https://alvynerabr-creator.github.io/Alvynera-site/#titulos) e [conquistas](https://alvynerabr-creator.github.io/Alvynera-site/#conquistas) compartilham o catálogo de regras em `rewards.js`. São nove categorias com sete níveis cada. A tela de cada categoria indica os níveis que liberam um título.

O aparelho registra o maior número de prompts pessoais, favoritos e cápsulas guardados ao mesmo tempo. Esses três contadores ficam no perfil local. Desde a versão 0.10 os dois títulos iniciais exigem login. Uma conta conectada também pode selecionar um título validado no servidor. Títulos obtidos com conteúdo local ficam no aparelho e não concedem benefícios, moedas ou posições no ranking.

O servidor calcula o progresso de moedas ganhas, missões resgatadas, presença, indicações válidas, produtos aprovados e apoio confirmado. Uma compra em moedas não apaga o histórico de moedas ganhas. O ranking considera somente apoios em reais confirmados com apelido público, até a 20ª posição. Apoios anônimos contam para a meta e o progresso particular, sem afetar a posição pública. O título na tabela acompanha a posição atual. Estornos confirmados deixam de contar.

## Versão 0.10

A área pública oferece chat temporário com texto, catálogo, comparação de planos e ranking do ALV Pulse. A opção Entrar e os links privados levam a #entrar quando a sessão está ausente. O login real depende da configuração do provedor Google. O visitante pode guardar o idioma e um código de indicação. A aplicação não abre o banco de conversas nem salva rascunhos ou personalização nesse modo. Dados legados de visitantes ficam intactos e não são associados a uma conta.

A simulação limita o visitante a pedidos de até 12 pontos no Pulse. O plano grátis com conta mantém 60 pontos diários. As mensagens offline não geram débito. Antes de conectar a IA, o servidor de inferência deve calcular o custo e controlar a cota diária acumulada também para visitantes. A estimativa no navegador serve apenas para orientar o uso.

* A Biblioteca reúne prompts, arquivos, favoritos, memórias e comparação dos modelos.
* O Perfil reúne identificação, família, conquistas, títulos, molduras e segurança.
* Financeiro reúne pagamentos, moedas, indicações, planos e cota de uso.
* Configurações reúne preferências, aparência, dados e histórico, notificações e ajuda.
* A Loja concentra o catálogo e a publicação de produtos das contas autorizadas.
