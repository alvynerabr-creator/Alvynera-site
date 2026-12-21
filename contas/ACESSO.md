# Login e proteção da conta

## Primeiro acesso

1. Abra a [entrada da Alvynera](https://alvynera-contas.alvynera-br.workers.dev/auth/entrar) no seu navegador pessoal, em janela normal. Se já estiver conectado pela versão anterior, use **Minha conta → Entrar novamente**.
2. Escolha **Entrar com Google** e use a mesma conta de antes. Preencha o nome do perfil e digite uma senha exclusiva da Alvynera duas vezes. O formulário aceita uma frase de 15 a 128 caracteres. Não use a senha do Google.
3. O navegador em que concluir o cadastro passa a ser o principal. Depois, você pode entrar com e-mail e senha ou com o provedor original. Para usar as ferramentas internas da equipe, entre pelo Google. O servidor ainda precisa autorizar cada ferramenta.
4. A senha local do histórico, se houver, continua separada. Alterar a senha da conta não recupera o histórico local bloqueado.

## Proteção opcional

Acesse **Minha conta → Segurança → Senha, autenticador e códigos de acesso** no navegador principal. As etapas ativadas são cumulativas. Trocar a senha, mudar fatores de segurança ou transferir o controle encerra as outras sessões.

- **Arquivo .txt**. Prepare o arquivo, baixe-o e informe o código de ativação. Só depois dessa confirmação o arquivo passa a valer. As outras dez linhas são códigos de entrada de uso único. Um navegador novo precisa de um deles além das demais etapas. Após o uso, o navegador pode ser lembrado por até 30 dias. Gere outro arquivo antes de esgotar os códigos. Ativar o novo invalida o antigo.
- **Aplicativo autenticador**. Cadastre manualmente a chave no aplicativo em modo baseado no tempo. Confirme com os seis dígitos atuais. Se acabou de usar o código, aguarde a troca. Guarde uma cópia protegida da chave do autenticador. O arquivo de entrada não substitui o TOTP.
- **E-mail**. Quando o remetente estiver configurado, teste o envio e confirme o código para ativar. Um novo código será solicitado ao entrar. Ele vale por cinco minutos. O acesso à caixa postal pode estar no mesmo aparelho e um e-mail não substitui o autenticador.

O arquivo pode ser copiado e sincronizado. Mantenha-o em local protegido. Nunca envie a terceiros o arquivo, códigos, senha ou chave do aplicativo. O suporte não deve pedir esses dados.

## Assinaturas e troca de aparelho

O servidor confere o navegador principal e a confirmação dos últimos dez minutos para pedidos, compras, alterações de plano, conferência manual e solicitações de reembolso de assinatura. A confirmação automática do provedor de pagamento concilia um pedido já criado. As exigências de idade, saldo e autorização familiar continuam valendo.

1. Entre no novo navegador. Conclua as etapas ativas.
2. No antigo, abra [Proteção da conta](https://alvynera-contas.alvynera-br.workers.dev/auth/protecao) e **Assinaturas e aparelho → Autorizar troca de navegador**.
3. No novo, abra a mesma página e informe sua senha e a autorização recebida. Ela vale por cinco minutos. Se usar autenticador, espere um novo código para cada ação.

A identificação depende de um cookie seguro que o login renova por até 180 dias. Não comprova a identidade física do aparelho. Troque a autorização antes de apagar cookies, desinstalar o navegador ou trocar o telefone. Se perder o navegador principal, não existe transferência automática. A recuperação assistida ainda não está disponível. Se esqueceu só a senha, entre pelo provedor original no navegador principal e use **Senha da conta → Redefinir senha** dentro de dez minutos.

## Configuração para a equipe técnica

O Worker `alvynera-contas` usa o banco `AUTH`. Aplique `schema.sql` antes de atualizar os três módulos `gateway.mjs`, `access.mjs` e `access-ui.mjs`. Mantenha as chaves existentes. Preserve `ALV_AUTH_KEY` entre versões. Essa chave privada é independente dos segredos do Google e da API. Uma substituição sem migração impede validar senhas e decifrar as chaves dos autenticadores. Não registre corpos de requisições de login, cookies, provas de senha ou respostas que contenham códigos.

- O navegador deriva uma prova com PBKDF2-SHA-256 usando 600 mil iterações e um contexto por e-mail. Essa prova é sensível como uma senha. A API valida o formato e persiste um verificador HMAC com sal aleatório por conta e chave privada. A regra de comprimento é aplicada no formulário. O servidor não recebe a senha em texto puro.
- O TOTP usa intervalos de 30 segundos e guarda o último intervalo aceito. A chave fica cifrada com AES-GCM. Os códigos em arquivo e os códigos enviados por e-mail ficam como verificadores. A etapa anterior à sessão expira em dez minutos, com até cinco tentativas. Há limites adicionais por conta, endereço de rede e envio.
- O código por e-mail precisa de `RESEND_API_KEY` como segredo e `ALV_EMAIL_FROM` como endereço de um domínio verificado no [Resend](https://resend.com/docs/api-reference/emails/send-email). Cadastre apenas após autorizar o serviço e revisar os custos. O limite inicial da aplicação é de um envio por minuto, oito por conta e cem na plataforma por janela de 24 horas.
- Para a Microsoft, registre um aplicativo Web para contas pessoais no [Microsoft Entra](https://entra.microsoft.com/). Use `https://alvynera-contas.alvynera-br.workers.dev/auth/microsoft/return` e defina `MICROSOFT_CLIENT_ID` e `MICROSOFT_CLIENT_SECRET` no Worker. A opção também depende do envio de e-mail para confirmar o endereço informado no primeiro acesso. Não há associação automática entre provedores por e-mail. O cadastro atual do Google permanece separado.
- O teste `node contas/test.mjs` usa SQLite em memória, dados fictícios e serviços simulados. Para ativar novos provedores, confira os retornos reais e o recebimento dos códigos com contas de teste autorizadas.
