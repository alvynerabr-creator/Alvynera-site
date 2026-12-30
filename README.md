# Alvynera-site

[Chat](https://alvynerabr-creator.github.io/Alvynera-site/) · [Entrar](https://alvynerabr-creator.github.io/Alvynera-site/#entrar) · [Loja](https://alvynerabr-creator.github.io/Alvynera-site/#loja) · [Planos](https://alvynerabr-creator.github.io/Alvynera-site/#planos) · [ALV Pulse](https://alvynerabr-creator.github.io/Alvynera-site/#apoio) · [Fórum](https://alvynerabr-creator.github.io/Alvynera-site/#forum)

[Campanhas](https://alvynerabr-creator.github.io/Alvynera-site/#campanhas) permite simular a distribuição de verba e salvar propostas. A revisão interna não efetua cobranças. Confira o [fluxo de análise e convites](contas/README.md#como-planejar-e-analisar).

[Moedas](https://alvynerabr-creator.github.io/Alvynera-site/#moedas) reúne saldo, extrato e campanhas opcionais após o login. A prévia de 30 segundos só dá um ponto de teste de chat. As [campanhas pagas](contas/README.md#campanhas-e-carteira) aguardam integração.

**Procurar chat** e **Biblioteca** ficam no menu lateral. **[Explorar](https://alvynerabr-creator.github.io/Alvynera-site/#explorar)** reúne a comunidade, a coleção, a loja e os pagamentos. A cota fica acima do perfil. No modo visitante, toque em Pulse para ver os limites. Configurações abre em tela cheia e mantém o rascunho ao voltar.

O visitante usa o ALV Pulse 0.0 em modo temporário, somente por texto. A simulação limita cada pedido a 5 pontos. As áreas pessoais, os planos, o apoio ao Pulse, as compras, as publicações, a carteira e o histórico exigem login. Uma conta gratuita nova começa em 5/5 e avança até 60/60 em 30 dias de atividade, ou em 10 com as quatro etapas opcionais concluídas. Veja o progresso em **Cota de uso**. O Pulse permanece offline e os testes não geram cobrança.

O [configurador de login](https://alvynerabr-creator.github.io/Alvynera-site/contas/configurar.html) monta os retornos Web do Google e da Microsoft. O [guia atual de idade](contas/IDADE.md) substitui as instruções antigas de ativação do verificador externo. Novas verificações de idade estão indisponíveis. As restrições de acesso permanecem em vigor.

Para a cota, vale a regra desta página. Enviar uma mensagem, salvar um prompt ou aplicar contexto conta como uma ação. Duas ações no mesmo dia de Brasília com pelo menos um minuto de intervalo registram um dia ativo. O progresso continua depois de pausas. A descrição do perfil, a ativação da verificação em duas etapas, a confirmação por e-mail e a confirmação por SMS reduzem a meta em cinco dias cada. A descrição pode ser privada. As confirmações de contato usam códigos separados da autenticação em duas etapas. Nenhuma delas altera a idade ou libera compras.

Os códigos ficam em **Configurações → Segurança → Verificar contatos** no navegador principal. O [guia de configuração](https://alvynerabr-creator.github.io/Alvynera-site/contas/configurar.html#codigos) indica os serviços necessários para habilitar o envio. Ao instalar o serviço de contas, aplique o esquema atualizado antes de publicar o Worker e inclua o módulo `contacts.mjs` junto aos demais módulos.

O GitHub Pages serve a interface pública. A API comercial, o banco da loja e os arquivos privados ficam na hospedagem da Alvynera. O serviço de contas roda em uma origem HTTPS independente e mantém a sessão no próprio domínio. Ao entrar pelo site público, o navegador salva apenas uma preferência de navegação para retornar a esse domínio. A aplicação confere a sessão antes de pedir outro login. Em um aparelho pessoal, deixe **Manter o login neste navegador** marcado. A sessão se renova com o uso do chat e expira após 365 dias sem renovação. Para ativar essa opção em uma sessão antiga, entre de novo. Sem essa opção, o cookie é de sessão e o limite do servidor é de 12 horas.

Consulte as [instruções de configuração de login, idade e pagamentos](contas/README.md).

Com Node 24, rode `node contas/interface-test.mjs` para conferir a navegação e o retorno à conta, `node contas/test.mjs` para simular o acesso pelo Google e `node contas/vault-test.cjs` para validar a proteção do histórico local. Os testes não usam credenciais reais.

