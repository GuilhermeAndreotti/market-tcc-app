# Desenvolvimento

## Organização

| Pasta | Conteúdo |
| --- | --- |
| `src/pages` | Uma tela por arquivo |
| `src/components` | Peças usadas em mais de uma tela |
| `src/auth` | Sessão e proteção de rotas |
| `src/lib` | API, tipos, cache e formatação |

## Configuração

Em desenvolvimento, não é preciso ter `.env`: o Vite repassa `/api` e `/uploads` para `http://localhost:3000`. Se a API estiver em outro endereço:

```bash
API_PROXY=http://localhost:4000 yarn dev
```

| Variável | Para quê |
| --- | --- |
| `VITE_API_URL` | Endereço da API, sem `/api`. Vazio usa a mesma origem |
| `VITE_FIREBASE_*` | Salvar as fotos no Firebase; veja a [decisão 0001](decisoes/0001-fotos-na-api-por-padrao.md) |

A porta 3001 é fixa porque faz parte do endereço de retorno do Mercado Livre e da liberação de CORS da API.

## Comandos

| Comando | Para quê |
| --- | --- |
| `yarn dev` | Rodar com recarga automática |
| `yarn typecheck`, `yarn lint`, `yarn format` | Tipos, regras e formatação |
| `yarn test` | Testes de formatação |
| `yarn build` | Gerar `dist/` |

## Publicar

Rode `yarn build` com `VITE_API_URL` definida e sirva `dist/`. O servidor precisa devolver `index.html` para qualquer rota desconhecida; sem isso, recarregar `/veiculos` dá erro 404.

## Refazer as capturas do README

Use um banco recém-criado com `yarn seed`, janela de 1440 × 900 no computador e 390 × 844 no celular. As imagens ficam em `docs/images`, em WebP.
