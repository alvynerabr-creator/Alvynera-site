# Verificação de idade da Alvynera

**A verificação real começa desligada.** O simulador funciona sem conta na Yoti e sem enviar documentos. Ele usa uma conta fictícia e mostra as regras de acesso. Não habilita compras ou publicações na conta de quem está testando.

## Testar agora

1. Entre com uma conta autorizada no [site de contas](https://alvynera-contas.alvynera-br.workers.dev/). Em **Minha conta**, abra o painel do seu cargo e selecione **Verificação de idade** ou **Simulador de idade** ou use o [atalho do simulador](https://alvynera-contas.alvynera-br.workers.dev/#idade).
2. Escolha **Confirmada**. Compare 12 e 13 anos, 15 e 16, depois 17 e 18. Para adolescentes, teste a caixa do responsável.
3. Troque para **Recusada**, **Inconclusiva**, **Em andamento**, **Expirada**, **Cancelada**, **Sessão incompatível** ou **Provedor indisponível**. A conta simulada deve ficar sem confirmação em todos esses casos.

| Faixa | Fórum e loja | Publicação no fórum | Compras |
| --- | --- | --- | --- |
| NV · sem confirmação | Bloqueados | Bloqueada | Bloqueadas |
| K12 · até 12 anos | Bloqueados | Bloqueada | Bloqueadas |
| T13 · 13 a 15 anos | Leitura | Com autorização do responsável | Moedas com aprovação por compra |
| T16 · 16 a 17 anos | Leitura | Com autorização do responsável | Moedas com aprovação por compra |
| A18 · 18 anos ou mais | Permitidos | Permitida | Conforme disponibilidade |

O chat protegido continua acessível, sujeito a cotas e às regras da conta. Essas faixas valem para novas verificações. Os registros anteriores permanecem como descrito no [plano da plataforma](PLANO.md). O simulador mostra a regra prevista para o Alv Love, que ainda depende do lançamento do recurso.

## Preparar o serviço com o adulto responsável pelo projeto

1. Consulte as [instruções de cadastro](https://developers.yoti.com/age-verification/onboarding). No [Yoti Hub](https://hub.yoti.com/get-started), crie a organização e uma aplicação de verificação de idade.
2. Solicite à [equipe da Yoti](https://support.yoti.com/get-in-touch) a habilitação de `AGE` para [Doc Scan](https://developers.yoti.com/age-verification/doc-scan) com verificação do documento e comparação com a selfie. Confirme documentos brasileiros aceitos, faixas atendidas, regras para menores, custos por tentativa e tratamento de dados. Uma resposta apenas «maior de 18» não permite determinar as quatro faixas.
3. Antes de receber documentos reais, defina o aviso de privacidade, participação do responsável, alternativa para quem não puder usar a câmera, revisão de erros, nova verificação por mudança de faixa e atendimento em caso de exclusão de dados. A conta não muda de faixa no aniversário automaticamente.
4. Valide em ambiente isolado com a Yoti. O simulador local e os testes automatizados usam dados fictícios. Eles não chamam o ambiente de testes oficial. O adaptador publicado usa a API de produção e não deve receber credenciais de teste. Confirme o formato de `method`, `doc_scan` e `age` antes da abertura ao público.

## Configurar o servidor

Use a área privada de configuração do **servidor da API da Alvynera**. O Worker de login da Cloudflare apenas encaminha pedidos. Não coloque credenciais no GitHub, no navegador, em mensagens ou em arquivos públicos.

| Variável | Valor esperado |
| --- | --- |
| `YOTI_SDK_ID` | Client SDK ID da aplicação, no formato UUID |
| `YOTI_API_KEY` | Chave da aplicação, guardada como segredo pelo servidor |
| `ALV_AGE_DAILY_LIMIT` | Número inteiro de 1 a 9999 para toda a plataforma em 24 horas. Comece com um limite pequeno dentro do orçamento aprovado. |
| `ALV_AGE_ENABLED` | Deixe ausente até concluir a validação e autorizar custos. Somente `yes` habilita o serviço. |

A origem de contas é a já configurada em `ALV_ACCOUNT_ORIGIN`. Em **Painel do fundador → Verificação de idade → Configuração do servidor**, o fundador vê o que está preenchido, sem acesso ao valor da chave. A presença das variáveis não confirma que a Yoti aceitou as credenciais.

### URLs desta instalação

- Conclusão em `https://alvynera-contas.alvynera-br.workers.dev/?age=return`
- Cancelamento em `https://alvynera-contas.alvynera-br.workers.dev/?age=cancel`
- Notificações por POST em `https://alvynera-aurora.duskybard1024.chatgpt.site/api/age/notice`

Ao mudar de domínio, revise a origem de contas e a URL de notificações. A API apenas confirma que recebeu a notificação. Nenhum desses links confirma a idade. A API [cria a sessão](https://developers.yoti.com/age-verification/create-a-session) e [consulta o resultado](https://developers.yoti.com/age-verification/results) diretamente. O servidor exige correspondência da sessão, referência aleatória da tentativa, aplicação, método, configuração e validade. Um resultado incerto não libera acesso.

## Operação e limites

- **Minha conta → Verificação de idade** mostra o estado da tentativa. Com o serviço ativo, o usuário confirma a saída do site e tem até 15 minutos para usar a página da Yoti. Na volta, a conta tenta consultar o resultado. Se precisar, use **Conferir resultado** ou **Encerrar tentativa**.
- Há uma tentativa simultânea por conta, com intervalo mínimo de um minuto entre inícios. Em 24 horas são até três inícios por conta e seis por perfil de navegador, dentro do limite geral. O navegador é reconhecido por cookie. Esses limites controlam aberturas e não garantem um preço em reais.
- O fundador pode pausar novas verificações com sessão recente. A ação fica na auditoria. Tentativas abertas ainda podem terminar. O acesso de laboratório por si só não mostra os números reais.
- A Yoti processa documento e selfie. A Alvynera converte a idade em faixa sem persistir a idade exata, data de nascimento, fotos ou documento. Ela mantém a faixa, estado e registros técnicos. O identificador externo é descartado ao encerrar a tentativa ou na limpeza de expiradas no próximo início. Os contadores por conta e navegador com mais de 24 horas são limpos quando se inicia outra tentativa. Não registre respostas brutas, chaves ou URLs de sessão no suporte.
- Antes da liberação pública, teste confirmação, cancelamento, recusa, resultado inconclusivo, indisponibilidade, sessão errada, expiração e repetição. Confira leitura e publicação do fórum, imagens, loja, compras, supervisão e exclusão de conta. Assinaturas e cargos não substituem a verificação.
