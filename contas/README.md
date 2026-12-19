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
* Antes de operar com dinheiro, valide em ambiente separado toda a conciliação com o provedor, inclusive pedidos simultâneos, reembolsos, contestações e pagamentos tardios. A automatização de estornos e repasses a criadores ainda não foi implementada. O painel mostra receita bruta confirmada. Moedas de teste não permitem saque. A campanha de 30 segundos é interna.
* O catálogo de demonstração contém materiais distribuídos com a interface. Para vender arquivos exclusivos em produção, mantenha o conteúdo pago em armazenamento privado, como no envio de produtos para análise.

## Testes

Execute `node contas/test.mjs` com Node 24 no repositório. O teste usa um Google simulado, dados temporários e SQLite em memória. Nenhum segredo real é necessário.

Para conferir a proteção local, abra **Minha conta → Proteger meus dados**, crie uma senha exclusiva, use **Bloquear agora** e recarregue a página. A senha local nunca deve ser a senha do Google. A cópia JSON exportada não é criptografada. O código de armazenamento está em [vault.js](../vault.js).

