# Login e proteção da conta

## Login automático neste navegador

Ao entrar, **Manter o login neste navegador** vem marcado por padrão. Desmarque em aparelhos compartilhados. A opção é lembrada neste navegador. A sessão temporária dura até 12 horas e pode terminar ao fechar o navegador. Para atualizar uma sessão antiga ou temporária, abra **Segurança → Ativar login automático** e entre com a opção marcada.

A Alvynera reabre o chat quando encontra a sessão válida neste navegador. O identificador de navegador sozinho não abre uma conta. Apagar cookies, usar uma aba anônima, mudar de navegador ou encerrar a sessão exige entrar outra vez. Com a opção marcada, a Alvynera renova o acesso ao verificar a sessão no chat, no máximo uma vez por dia. Não há uma data final fixa enquanto você continuar usando a conta. Depois de 365 dias sem renovação, é preciso entrar de novo. Sessões criadas na versão anterior mantêm o prazo original até você entrar novamente.

## Primeiro acesso

1. Abra a [entrada da Alvynera](https://alvynera-contas.alvynera-br.workers.dev/auth/entrar) no seu navegador pessoal, em janela normal. Se já estiver conectado pela versão anterior, use **Minha conta → Entrar novamente**.
2. Escolha **Entrar com Google** e use a mesma conta de antes. Preencha o nome do perfil e digite uma senha exclusiva da Alvynera duas vezes. O formulário aceita uma frase de 15 a 128 caracteres. Não use a senha do Google.
3. Ao tocar em **Salvar e abrir o chat**, o site abre o chat. O navegador em que concluir o cadastro passa a ser o principal. A proteção extra pode ser configurada depois. Depois, você pode entrar com e-mail e senha ou com o provedor original. Para usar as ferramentas internas da equipe, entre pelo Google. O servidor ainda precisa autorizar cada ferramenta.
4. A senha local do histórico, se houver, continua separada. Alterar a senha da conta não recupera o histórico local bloqueado.

### Entrar pela Microsoft

Use uma conta pessoal da Microsoft. Caso ela não informe um e-mail, digite o endereço e toque em **Continuar**.

- **Primeiro acesso** — Escolha o nome do perfil, crie a senha da Alvynera e toque em **Salvar e abrir o chat**. Não precisa receber um código para começar. Use a mesma conta Microsoft para voltar.
- **E-mail já cadastrado** — Entre com a senha da Alvynera ou pelo provedor original. As proteções já ativadas continuam valendo. Usar o mesmo endereço não vincula duas contas.
- **Verificação opcional** — Para habilitar também a entrada com e-mail e senha, abra **Segurança → Verificar contatos → Verificar e-mail** no navegador principal. Digite o código recebido nessa etapa. Isso não ativa o envio de códigos a cada login.

Se aparecer **MS-215**, a equipe deve conferir o valor do segredo do cliente no Entra. **MS-222** indica que o segredo venceu. O usuário deve informar apenas a mensagem curta de erro. Nunca peça o endereço completo da página de retorno, a senha ou o código de verificação.

## Códigos de confirmação

Em Preferências ou na tela de entrada, selecione português, inglês ou espanhol. O idioma acompanha o pedido do código, inclusive quando o país do telefone é outro. A API aceita apenas os idiomas previstos. Sem preferência explícita, consulta os idiomas do navegador e, por padrão, usa português.

O e-mail tem uma versão em texto e outra em HTML. A marca e a paisagem estão incorporadas à mensagem. Login, ativação da segunda etapa, confirmação de contato e alteração de endereço têm instruções distintas. O aviso ao endereço anterior não contém código nem mostra o novo endereço.

Selecione os seis dígitos no e-mail e copie. Na mesma etapa da Alvynera, use **Colar código** ou cole manualmente. O botão só tenta ler a área de transferência quando acionado e só aceita seis dígitos. Confira o valor antes de confirmar. O ícone no e-mail indica o gesto de cópia, sem executar scripts. Não envie códigos ao suporte.

Para o celular, use o navegador principal. Em **Segurança → Verificar contatos → Telefone**, salve um celular e escolha **Enviar código por SMS** quando disponível. O serviço [Twilio Verify](https://www.twilio.com/docs/verify/api/verification) envia e valida o código no [idioma do pedido](https://www.twilio.com/docs/verify/supported-languages). A Alvynera limita a etapa a cinco minutos e cinco tentativas. Salvar um telefone não solicita SMS. O pedido usa somente o celular salvo no servidor. Linhas fixas continuam disponíveis para cadastro no Brasil, sem verificação por SMS.

## Atualizar os contatos

Entre pelo navegador principal e abra **Configurações → Segurança → Verificar contatos**.

- **Alterar e-mail** — Confira o endereço sugerido pelo provedor ou digite outro. Use a senha da Alvynera e confirme o código recebido no endereço novo em até 5 minutos. Se o autenticador estiver ativo, informe também o código do aplicativo. A senha continua a mesma e as demais sessões são encerradas. O sistema tenta avisar o endereço anterior quando ele já estava confirmado.
- **Adicionar telefone** — Escolha o país ou a região. O Brasil (+55) vem selecionado. Digite o DDD junto com o número ou cole o telefone completo com + e o código do país. O campo vazio usa letras X como guia. A pontuação aparece enquanto você digita. Confira o país e o resultado antes de salvar, especialmente se várias regiões compartilharem o mesmo código. No Brasil, o campo aceita fixos de oito dígitos e celulares de nove, além do DDD. Para um celular antigo, confirme se quer incluir o 9. O formato e a quantidade de dígitos variam por país. Só a verificação por SMS confirma o acesso ao número.
- **Verificar o celular** — Salvar guarda o contato cifrado e mantém a verificação pendente. Para verificar, solicite o código por SMS quando o serviço estiver disponível. O bônus de cota exige a confirmação. Um telefone fixo fica apenas como contato. Para remover um número, confirme sua senha e o autenticador, se estiver ativo.
- **Nome de exibição** — Use **Perfil → Editar perfil**. O nome é independente do endereço de login e não é sobrescrito pelo Google nem pela Microsoft.

## Foto de perfil

Em **Minha conta → Editar perfil → Alterar foto**, escolha uma imagem de até 5 MB. Arraste para posicionar e use dois dedos para ampliar ou reduzir. No computador, use as setas e a barra de zoom. Toque em **Usar foto** e depois em **Salvar alterações**. A foto fica neste navegador. O nome e a descrição são salvos na conta.

## Proteção opcional

Selecione a engrenagem ao lado do seu nome e abra [Configurações da conta → Segurança](https://alvynera-contas.alvynera-br.workers.dev/#seguranca) no navegador principal. As etapas ativadas são cumulativas. Trocar a senha, mudar fatores de segurança ou transferir o controle encerra as outras sessões.

- **Arquivo .txt**. Prepare o arquivo, baixe-o e informe o código de ativação. Só depois dessa confirmação o arquivo passa a valer. As outras dez linhas são códigos de entrada de uso único. Um navegador novo precisa de um deles além das demais etapas. Após o uso, o navegador pode ser lembrado por até 30 dias. Gere outro arquivo antes de esgotar os códigos. Ativar o novo invalida o antigo.
- **Aplicativo autenticador**. Abra o [autenticador](https://alvynera-contas.alvynera-br.workers.dev/auth/protecao?open=totp). Escaneie o QR Code gerado no navegador ou toque em **Estou no mesmo celular** e cadastre a chave manualmente no aplicativo em modo baseado no tempo. Confirme com os seis dígitos atuais. Se acabou de usar o código, aguarde a troca. Guarde uma cópia protegida da chave do autenticador. O arquivo de entrada não substitui o TOTP.
- **E-mail**. Quando o remetente estiver configurado, teste o envio e confirme o código para ativar. Um novo código será solicitado ao entrar. São seis dígitos de uso único com validade de cinco minutos. Aguarde um minuto para pedir outro. Só o último código enviado nessa etapa é válido. O acesso à caixa postal pode estar no mesmo aparelho e um e-mail não substitui o autenticador.

O arquivo pode ser copiado e sincronizado. Mantenha-o em local protegido. Nunca envie a terceiros o arquivo, códigos, senha ou chave do aplicativo. O suporte não deve pedir esses dados.

## Assinaturas e troca de aparelho

O servidor confere o navegador principal e a confirmação dos últimos dez minutos para pedidos, compras, alterações de plano, conferência manual e solicitações de reembolso de assinatura. A confirmação automática do provedor de pagamento concilia um pedido já criado. As exigências de idade, saldo e autorização familiar continuam valendo.

1. Entre no novo navegador. Conclua as etapas ativas.
2. No antigo, abra [Proteção da conta](https://alvynera-contas.alvynera-br.workers.dev/auth/protecao) e **Assinaturas e aparelho → Autorizar troca de navegador**.
3. No novo, abra a mesma página e informe sua senha e a autorização recebida. Ela vale por cinco minutos. Se usar autenticador, espere um novo código para cada ação.

Em **Sessões e navegadores**, dois navegadores no mesmo celular aparecem como sessões separadas. O campo **Neste navegador** identifica o acesso atual. O navegador principal é indicado separadamente. Encerre apenas a sessão que desejar.

A identificação depende de um cookie seguro, renovado com a sessão por até 365 dias. Não comprova a identidade física do aparelho. Troque a autorização antes de apagar cookies, desinstalar o navegador ou trocar o telefone. Se perder o navegador principal, não existe transferência automática. A recuperação assistida ainda não está disponível. Se esqueceu só a senha, entre pelo provedor original no navegador principal e use **Senha da conta → Redefinir senha** dentro de dez minutos.

## Segurança e equipe

Em **Eventos de segurança**, confira as últimas 30 ocorrências dos últimos 30 dias. Se houver algo estranho, abra **Senha e navegador principal → Desconectar outros aparelhos**. Confirme a senha e, se estiver ativo, o código do aplicativo. As outras sessões serão encerradas, inclusive acessos lembrados pelo arquivo. Revise também a segurança do provedor original.

Para consultar o [Portal da equipe](https://alvynera-contas.alvynera-br.workers.dev/#admin), entre pelo Google com uma conta autorizada. Para alterar configurações ou moderar, use o navegador principal, ative o autenticador e toque em **Confirmar acesso** no portal. A confirmação por senha e código libera as operações do cargo por cinco minutos nessa sessão. Cada integrante pode tentar até 15 alterações por minuto e 90 por hora.

O fundador acompanha os totais de acesso no navegador principal. Em **Painel do fundador → Visão geral → Pausas por serviço**, pode suspender novas operações de um setor por 15, 30 ou 60 minutos. Registre o motivo para pausar ou retomar. A pausa termina no prazo mesmo sem intervenção. Em **Fila de análise**, a equipe autorizada acompanha os pedidos e as denúncias. As ferramentas de **Modelos e testes** dependem da permissão individual. As simulações de planos não alteram cobranças.

## Configuração para a equipe técnica

O Worker `alvynera-contas` usa o banco `AUTH`. Aplique `schema.sql` antes de atualizar os módulos `gateway.mjs`, `access.mjs`, `access-ui.mjs`, `contacts.mjs`, `mail.mjs` e `qr.mjs`. Mantenha as chaves existentes. Preserve `ALV_AUTH_KEY` entre versões. Essa chave privada é independente dos segredos do Google e da API. Uma substituição sem migração impede validar senhas e decifrar as chaves dos autenticadores. Não registre corpos de requisições de login, cookies, provas de senha ou respostas que contenham códigos.

- O navegador deriva uma prova com PBKDF2-SHA-256 usando 600 mil iterações e um contexto por e-mail. Essa prova é sensível como uma senha. A API valida o formato e persiste um verificador HMAC com sal aleatório por conta e chave privada. A regra de comprimento é aplicada no formulário. O servidor não recebe a senha em texto puro.
- O TOTP usa intervalos de 30 segundos e guarda o último intervalo aceito. A chave fica cifrada com AES-GCM. Os códigos em arquivo e os códigos enviados por e-mail ficam como verificadores. A etapa anterior à sessão expira em dez minutos, com até cinco tentativas. Há limites adicionais por conta, endereço de rede e envio.
- **Gmail para testes sem domínio próprio**. Use apenas uma conta de suporte dedicada. Ative a verificação em duas etapas e crie uma [senha de app](https://myaccount.google.com/apppasswords) exclusiva para a Alvynera. No Worker, em **Configurações → Variáveis e segredos**, defina `ALV_GMAIL_USER` como texto com o endereço completo e `ALV_GMAIL_APP_PASSWORD` como **Segredo** com a senha de app de 16 caracteres. Implante a alteração. Nunca use a senha normal da conta. O envio usa TLS desde a conexão a `smtp.gmail.com` pela porta 465. O login dos usuários pelo Google continua separado e não solicita acesso ao Gmail.
- **Resend com domínio verificado**. Sem `ALV_GMAIL_APP_PASSWORD`, o Worker usa `RESEND_API_KEY` como segredo e `ALV_EMAIL_FROM` como endereço de um domínio verificado no [Resend](https://resend.com/domains). O remetente de teste só envia ao e-mail da própria conta. Para migrar ao Resend, configure o novo remetente, remova o segredo de app do Worker e revogue a senha de app no Google.
- **SMS opcional** — Configure os segredos `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` e `TWILIO_VERIFY_SERVICE_SID` no Worker de contas. Use um serviço Verify com nome Alvynera, SMS habilitado para os países atendidos e códigos de seis dígitos. Confirme os limites e custos no provedor. Não coloque credenciais no repositório. O telefone é salvo em `saved_phones` com chave derivada para esse fim. O banco mantém os contatos separados da tabela de confirmações. Os prefixos internacionais e comprimentos nacionais foram extraídos dos [metadados do libphonenumber](https://github.com/google/libphonenumber/blob/master/resources/PhoneNumberMetadata.xml). A validação local do formato não comprova que a linha recebe SMS.
- **Teste de entrega**. Em **Configurações → Segurança**, solicite um código de e-mail, verifique a caixa de entrada e confirme o código na mesma etapa. O aceite pelo provedor não garante a entrega. A aplicação permite um envio por minuto por conta, oito por conta e cem na plataforma por janela de 24 horas. Em caso de falha, invalida o código e evita um segundo envio por outro serviço.
- Para a Microsoft, registre um aplicativo Web para contas pessoais no [Microsoft Entra](https://entra.microsoft.com/). Use `https://alvynera-contas.alvynera-br.workers.dev/auth/microsoft/return` e defina `MICROSOFT_CLIENT_ID` e `MICROSOFT_CLIENT_SECRET` no Worker. A entrada pela Microsoft usa o identificador estável do provedor. A tabela `pending_emails` guarda o endereço sugerido até a confirmação voluntária, sem reservar o endereço como login ou conceder bônus de cota. Não há associação automática entre provedores por e-mail. O cadastro atual do Google permanece separado.
- O teste `node contas/test.mjs` usa SQLite em memória, dados fictícios e serviços simulados. Para ativar novos provedores, confira os retornos reais e o recebimento dos códigos com contas de teste autorizadas.
