# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), com [versionamento semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [2.0.0] - 2026-12-29

Interface refeita. Exige a versão 2.0 da API.

### Added

- Painel com valor em estoque, vendas do mês, perguntas sem resposta e carros há mais tempo no pátio.
- Página própria de cada veículo, com ficha técnica, anúncio e perguntas.
- Prévia do anúncio enquanto ele é escrito, com aviso do que falta no cadastro.
- Tela que reúne as perguntas de todos os anúncios.
- Venda de veículo, com opção de desfazer.
- Busca, filtros e ordenação do estoque, guardados no endereço da página.
- Aviso quando o Mercado Livre está no modo simulado.
- Layout para celular.
- Documentação em `docs/`, `AGENTS.md` e este changelog.

### Changed

- Identidade visual nova: cores, tipografia, logo e placa do veículo como elemento de identificação.
- Create React App trocado por Vite; React 19, Ant Design 6 e React Router 7.
- Variáveis de ambiente agora começam com `VITE_`.
- Fotos vão para a própria API por padrão. O Firebase continua disponível por configuração.
- Endereços novos: `/painel`, `/veiculos`, `/perguntas`, `/integracao` e `/equipe`.

### Fixed

- O front esperava campos de publicação e venda que a API não devolvia.
- As permissões dependiam do navegador; agora quem decide é a API.

### Removed

- Bootstrap, CoreUI e outras dependências sem uso.
- Configuração do Firebase escrita no código.

## [1.0.0] - 2025-09-14

Versão entregue no TCC.
