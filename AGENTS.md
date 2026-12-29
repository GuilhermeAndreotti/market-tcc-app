# AGENTS.md

Interface de estoque para revendas de veículos, com anúncios no Mercado Livre. A API fica em outro repositório, `market-api`.

## Regras obrigatórias

- **Nunca faça requisições ao Mercado Livre.** Rode a API com `MERCADO_LIVRE_DRIVER=mock`; testes com a conta real são feitos só pelo dono do projeto.
- Documentação, comentários e textos da interface em pt-BR. Nomes no código em inglês.
- Use `yarn` (versão 1).
- Nada secreto em variáveis `VITE_`: elas vão para o navegador.
- Leia o [guia visual](docs/design.md) antes de mexer em telas.
- Mudança visível para o usuário entra no `CHANGELOG.md`. Se mudar uma tela do README, refaça a captura.

## Onde mexer

| Para mudar... | Comece por |
| --- | --- |
| Rotas e permissões de tela | `src/router.tsx` e `src/auth/` |
| Chamadas à API | `src/lib/api.ts` e `src/lib/types.ts` |
| Cache e ações com aviso | `src/lib/queries.ts` |
| Cores e componentes do Ant Design | `src/theme.ts` |
| Layout e estilos próprios | `src/styles.css` |
| Preços, datas e placas | `src/lib/format.ts` |
| Onde as fotos são salvas | `src/lib/photos.ts` |
| Anúncio | `src/components/ListingDrawer.tsx` |
| Placa do veículo | `src/components/Plate.tsx` |

## Invariantes essenciais

- **Esconder um botão não é permissão**: quem decide é a API.
- **Listas de escolha e opcionais vêm da API**, em `/vehicles/catalog`. Não repita essas listas aqui.
- **Ações usam `useAction`**: ele mostra o erro da API e recarrega os dados. Se a ação apaga algo que está na tela, informe `removes`.
- **`/mercado-livre-integration` precisa existir**: é o endereço de retorno cadastrado no Mercado Livre.
- **Amarelo é só para o Mercado Livre.** Não o use como destaque comum.

## Validar

```bash
yarn typecheck && yarn lint && yarn test && yarn build
```

Depois, abra a tela alterada no computador e em 390 px de largura.
