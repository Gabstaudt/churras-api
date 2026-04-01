# DEV-01 - Backend (churras-api)

Este documento registra as alteracoes da DEV-01 no backend.

## Objetivo

Dar suporte as mudancas de estoque/produtos/perfis/usuarios feitas no frontend `controle-churrascaria`.

## Entregas implementadas

### 1. Estrutura de dominio em memoria

- Criado `StoreService` com dados em memoria para:
  - produtos
  - estoque
  - perfis
  - usuarios
- Inicializacao com dados padrao:
  - perfil `Administrador`
  - perfil `Funcionario`
  - usuario admin padrao
  - usuario funcionario exemplo

Arquivos:
- `src/domain.types.ts`
- `src/store.service.ts`

### 2. Rotas de produtos

- `GET /api/products`
- `GET /api/products/approved`
- `POST /api/products`
- `PATCH /api/products/:id`
- `PATCH /api/products/:id/status`
- `DELETE /api/products/:id`

Arquivo:
- `src/products.controller.ts`

### 3. Rotas de estoque

- `GET /api/stock`
- `GET /api/stock/history`
- `POST /api/stock/entry`
- `POST /api/stock/exit`
- `PATCH /api/stock/:productCode`

Regras:
- estoque vinculado a produtos aprovados
- busca por codigo/nome no backend
- historico de movimentacao armazenado no backend com:
  - tipo (entrada/saida)
  - produto
  - quantidade
  - ator (nome/codigo)
  - origem (employee/admin/system)

Arquivo:
- `src/stock.controller.ts`

### 4. Rotas de perfis

- `GET /api/profiles`
- `POST /api/profiles`
- `PATCH /api/profiles/:id`
- `DELETE /api/profiles/:id`

Arquivo:
- `src/profiles.controller.ts`

### 5. Rotas de usuarios

- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/:id/status`
- `PATCH /api/users/:id/profile`

Arquivo:
- `src/users.controller.ts`

### 6. Swagger / OpenAPI

- Swagger habilitado em:
  - `GET /api/docs`
- Prefixo global:
  - `/api`
- CORS habilitado
- Controllers anotados com `@ApiTags`, `@ApiOperation` e exemplos de `@ApiBody`.

Arquivos:
- `src/main.ts`
- `src/products.controller.ts`
- `src/stock.controller.ts`
- `src/profiles.controller.ts`
- `src/users.controller.ts`

### 7. Integracao com frontend

As rotas acima foram usadas para integrar o frontend nos fluxos de:
- produtos (CRUD + aprovacao/rejeicao)
- estoque (entrada/saida/listagem/ajuste)
- base de perfis e usuarios

## Validacao

- `npm run build` executado com sucesso
- `npm test -- --runInBand` executado com sucesso

### 8. Pipeline CI/CD com GitHub Actions

- Adicionado pipeline de CI para `pull_request` e `push` (`main`/`develop`) com:
  - `npm ci`
  - lint
  - testes (`jest`)
  - build
  - upload do artefato `dist`
- Adicionado pipeline de CD para `push` em `main`, tags `v*` e execucao manual:
  - reexecuta gates de qualidade (lint/test/build)
  - gera e publica imagem Docker no GHCR (`ghcr.io/<owner>/<repo>`)
- Adicionado `Dockerfile` multi-stage para build e execucao da API em producao.

Arquivos:
- `.github/workflows/ci.yml`
- `.github/workflows/cd.yml`
- `Dockerfile`
