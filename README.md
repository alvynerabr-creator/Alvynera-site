# Alvynera-site

[Chat](https://alvynerabr-creator.github.io/Alvynera-site/) · [Entrar](https://alvynerabr-creator.github.io/Alvynera-site/#entrar) · [Loja](https://alvynerabr-creator.github.io/Alvynera-site/#loja) · [Planos](https://alvynerabr-creator.github.io/Alvynera-site/#planos) · [ALV Pulse](https://alvynerabr-creator.github.io/Alvynera-site/#apoio) · [Fórum](https://alvynerabr-creator.github.io/Alvynera-site/#forum)

O visitante usa o ALV Pulse em modo temporário, somente por texto. A simulação limita cada pedido a 12 pontos. As áreas pessoais, compras, publicações, carteira e histórico exigem login. A conta gratuita tem cota de 60 pontos por dia. Os modelos permanecem offline e os testes não geram cobrança.

O GitHub Pages serve a interface pública. A API comercial, o banco da loja e os arquivos privados ficam na hospedagem da Alvynera. O serviço de contas roda em uma origem HTTPS independente e aguarda a configuração do proprietário.

Consulte as [instruções de configuração de login, idade e pagamentos](contas/README.md).

Com Node 24, rode `node contas/test.mjs` para simular o acesso pelo Google e `node contas/vault-test.cjs` para validar a proteção do histórico local. Os testes não usam credenciais reais.

