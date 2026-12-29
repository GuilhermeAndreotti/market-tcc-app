# Market

Sistema para revendas de veículos: organiza o estoque e publica os carros no Mercado Livre. Nasceu como meu TCC e ganhou interface nova na versão 2.0.

A API fica em [market-api](https://github.com/GuilhermeAndreotti/market-api).

![Painel com o valor em estoque, as vendas do mês, as perguntas sem resposta e os carros há mais tempo no pátio](docs/images/painel.webp)

## Telas

### Estoque

Busca por marca, modelo, cor, ano ou placa. O amarelo marca o que está no Mercado Livre.

![Lista de veículos em cartões com foto, preço e placa](docs/images/veiculos.webp)

### Veículo

Fotos, ficha técnica, situação do anúncio e perguntas dos compradores na mesma página.

![Página de um Fiat Pulse anunciado, com fotos, preço e placa](docs/images/veiculo.webp)

### Anúncio

A prévia muda enquanto você escreve. Se faltar algo no cadastro, a tela diz o quê.

![Painel lateral de anúncio, com o formulário à esquerda e a prévia à direita](docs/images/anunciar.webp)

### Cadastro

Só marca, modelo e ano são obrigatórios para salvar.

![Formulário de veículo com fotos e dados de identificação](docs/images/cadastro.webp)

<details>
<summary><strong>Perguntas, integração, equipe e entrada</strong></summary>

![Lista de perguntas sem resposta](docs/images/perguntas.webp)

![Conta do Mercado Livre conectada, no modo simulado](docs/images/integracao.webp)

![Equipe, com a permissão de anunciar de cada pessoa](docs/images/equipe.webp)

![Tela de entrada](docs/images/login.webp)

</details>

### No celular

![Painel, estoque, veículo e perguntas em telas de celular](docs/images/celular.webp)

## Rodar

1. Suba a [market-api](https://github.com/GuilhermeAndreotti/market-api#rodar), de preferência com `yarn seed`, que cadastra veículos de demonstração.
2. Aqui, com Node 24+ e Yarn 1:

```bash
yarn
yarn dev
```

Abra `http://localhost:3001` e entre com `master` / `master`. O sistema pede uma senha nova no primeiro acesso.

O Mercado Livre começa **simulado**: dá para publicar, encerrar e responder perguntas sem conta e sem enviar nada. Para usar uma conta real, veja o [roteiro na API](https://github.com/GuilhermeAndreotti/market-api/blob/main/docs/mercado-livre.md).

## Tecnologias

React 19, TypeScript, Vite 8, Ant Design 6, TanStack Query e React Router 7.

## Documentação

- [Índice](docs/README.md)
- [Histórico de mudanças](CHANGELOG.md)
- [Guia para agentes de código](AGENTS.md)

As fotos dos carros vêm do Wikimedia Commons, com [autores e licenças](docs/images/CREDITOS.md).
