# 0001: Fotos na API por padrão

**Situação:** aceita em 2026-12-29

## Contexto

As fotos iam direto do navegador para o Firebase, com a configuração escrita no código. Sem acesso àquele projeto, não dava para cadastrar um veículo com foto.

## Decisão

Por padrão, a foto é enviada para a API, que a salva em disco. Com `VITE_FIREBASE_STORAGE_BUCKET` preenchida, volta a ir para o Firebase.

## Consequências

- O projeto funciona após o clone, sem conta em outro serviço.
- Fotos antigas do Firebase continuam aparecendo, porque o endereço completo está salvo no veículo.
- No Firebase, o envio não passa pelo login do Market: as regras do bucket precisam permiti-lo.
- Excluir um veículo apaga só as fotos salvas na API.
