# Alvynera-site

[Chat](https://alvynerabr-creator.github.io/Alvynera-site/) · [Entrar](https://alvynerabr-creator.github.io/Alvynera-site/#entrar) · [Loja](https://alvynerabr-creator.github.io/Alvynera-site/#loja) · [Planos](https://alvynerabr-creator.github.io/Alvynera-site/#planos) · [ALV Pulse](https://alvynerabr-creator.github.io/Alvynera-site/#apoio) · [Fórum](https://alvynerabr-creator.github.io/Alvynera-site/#forum)

**Procurar chat** e **Biblioteca** ficam no menu lateral. **[Explorar](https://alvynerabr-creator.github.io/Alvynera-site/#explorar)** reúne a comunidade, a coleção, a loja e os pagamentos. A cota fica acima do perfil. No modo visitante, toque em Pulse para ver os limites. Configurações abre em tela cheia e mantém o rascunho ao voltar.

O visitante usa o ALV Pulse 0.0 em modo temporário, somente por texto. A simulação limita cada pedido a 12 pontos. As áreas pessoais, compras, publicações, carteira e histórico exigem login. A conta gratuita tem cota de 60 pontos por dia. O Pulse permanece offline e os testes não geram cobrança.

O GitHub Pages serve a interface pública. A API comercial, o banco da loja e os arquivos privados ficam na hospedagem da Alvynera. O serviço de contas roda em uma origem HTTPS independente e mantém a sessão no próprio domínio. Ao entrar pelo site público, o navegador salva apenas uma preferência de navegação para retornar a esse domínio. A aplicação confere a sessão antes de pedir outro login. Em um aparelho pessoal, marque **Manter a sessão por até 30 dias neste aparelho** antes de entrar com Google. Sem essa opção, o cookie é de sessão e o limite do servidor é de 12 horas.

Consulte as [instruções de configuração de login, idade e pagamentos](contas/README.md).

Com Node 24, rode `node contas/interface-test.mjs` para conferir a navegação e o retorno à conta, `node contas/test.mjs` para simular o acesso pelo Google e `node contas/vault-test.cjs` para validar a proteção do histórico local. Os testes não usam credenciais reais.

