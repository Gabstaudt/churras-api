# DEV-02 - Etiquetas por Saida e Checkout por Barcode (Backend)

Este documento registra a entrega da DEV-02 no `churras-api`.

## Objetivo

Dar suporte backend ao fluxo de etiqueta por retirada e pagamento no caixa via leitura de barcode.

## Escopo implementado

### 1. Modelo de saida unitaria

- Criado `StockExit` com:
  - `id`
  - `barcode`
  - `productCode`
  - `productName`
  - `productPrice`
  - `movementId`
  - `actorName`
  - `actorCode`
  - `status` (`pending` | `paid`)
  - `createdAt`
  - `paidAt`
  - `paidBy`

### 2. Geracao de barcode por retirada

- Em `removeStock`, cada unidade retirada gera uma saida individual com barcode unico.
- A resposta da saida agora inclui lista de `exits`.

### 3. Checkout de caixa por barcode

- Metodos de servico para:
  - listar pendencias
  - buscar por barcode
  - finalizar checkout por lista de barcodes
- Na finalizacao, as saidas viram `paid`.

### 4. Rotas novas

- `GET /api/stock/exits/pending`
- `GET /api/stock/exits/barcode/:barcode`
- `POST /api/stock/checkout/finalize`

### 5. Swagger

- Rotas novas documentadas no grupo `stock`.

## Arquivos alterados

- `src/domain.types.ts`
- `src/store.service.ts`
- `src/stock.controller.ts`

## Validacao

- `npm run build` executado com sucesso.
