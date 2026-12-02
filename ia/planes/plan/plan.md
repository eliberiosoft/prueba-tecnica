# Implementation Plan: Catálogo de Productos UPC

**Branch**: `main` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-catalogo-productos-upc/spec.md`

## Summary

Aplicación full-stack para el catálogo de productos UPC: una API NestJS con TypeORM sobre el
PostgreSQL entregado, un Front Next.js que habla con la API solo desde su servidor (rutas `/bff` y
cookie `httpOnly`) y nginx como único origen para el navegador. La carga del CSV es un comando
transaccional que conserva las 120 filas crudas con su estado y siembra el catálogo una sola vez por
fila (huella). Todo se levanta con `./scripts/stack.sh up`. Las decisiones técnicas están en
[research.md](research.md).

## Technical Context

**Language/Version**: TypeScript `strict` sobre Node.js 22 LTS (~5.9 en la API, ~6.0 en la web)

**Primary Dependencies**: API: NestJS 11 (ver research §1), TypeORM 0.3 + `pg`, class-validator,
class-transformer, `@nestjs/config`, `@nestjs/jwt`, argon2, csv-parse. Web: Next.js 16 (App Router,
salida standalone), React 19, jose (solo para leer el payload en el servidor). ESLint 10 y Prettier 3
en ambos.

**Storage**: PostgreSQL 16 del `services/docker-compose.yml` (contenedor `prueba-upc-db`);
esquema solo por migraciones (`synchronize: false`).

**Testing**: Jest 30 + ts-jest en ambos workspaces; supertest para los e2e de la API.

**Target Platform**: contenedores Linux con Docker Compose; macOS (bash 3.2) para `stack.sh`.

**Project Type**: aplicación web (API REST + Front con BFF) en un monorepo de npm workspaces.

**Performance Goals**: uso interno; listado paginado (20 por página, máximo 100) y carga de 120
filas en segundos.

**Constraints**: un solo origen para el navegador; el token nunca llega al navegador; sin CORS;
sin microservicios, CQRS ni Redis.

**Scale/Scope**: 2 usuarios, ~110 productos, 5 pantallas y 8 endpoints.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo se cumple | Estado |
|---|---|---|
| I. Secreto JWT exclusivo de la API | `JWT_SECRET` solo en la API; HS256 fijo al firmar y verificar; `expiresIn: '1h'`; sin `X-Jwt-Secret` | Cumple |
| II. Login por POST, error único | `POST /auth/login`; mismo 401 y mismo tiempo (hash ficticio) | Cumple |
| III. argon2 y restablecimiento | argon2id; `npm run user:reset-password` | Cumple |
| IV. Contrato HTTP estándar | Bearer en todo; `DELETE /products/:id`; ningún `GET` modifica | Cumple |
| V. Sesión en cookie y BFF | Cookie `session` `httpOnly`/`Strict`/`Secure` con https; `/bff` reenvía con Bearer; verificación de `Origin` | Cumple |
| VI. Auditoría en la API | El servicio asigna fechas y usuario; `whitelist` descarta los campos enviados | Cumple |
| VII. Integridad del UPC | `varchar(12)` con `CHECK` y `UNIQUE`; 409; la carga no relaja restricciones y registra las 120 filas | Cumple |
| VIII. Errores sin detalles | Filtro global; 500 genérico con `requestId`; detalle en el log | Cumple |
| IX. Un origen, carga por comando | nginx como origen único; sin CORS; `npm run load` sin endpoint | Cumple (ver nota de puertos) |
| X. Configuración y secretos | `.env.example` sin secreto real; `stack.sh` genera `JWT_SECRET`; validación al arrancar | Cumple |
| XI. Fechas UTC | `timestamptz`; mapper que formatea sin milisegundos | Cumple |
| XII. Permisos en la API y pruebas | `RolesGuard` global; pruebas por regla (ver research §10) | Cumple |
| XIII. Monorepo y un comando | npm workspaces; `./scripts/stack.sh up` | Cumple |
| XIV. Código limpio | Módulos de dominio con controller, service, repositorio, DTOs y mappers; `strict` | Cumple |

Nota de puertos: los puertos 3000 y 3001 se publican para revisar con Postman o curl, como prevé el
PDF. El navegador usa nginx; la API no habilita CORS y el BFF rechaza escrituras de otro origen, así
que publicar los puertos no abre un segundo origen para la sesión.

**Re-check post-diseño**: los contratos ([contracts/](contracts/)) y el modelo
([data-model.md](data-model.md)) no introducen desviaciones. Gate superado.

## Project Structure

### Documentation (this feature)

```text
specs/001-catalogo-productos-upc/
├── spec.md
├── plan.md              # este archivo
├── research.md          # fase 0
├── data-model.md        # fase 1
├── quickstart.md        # fase 1
├── contracts/           # fase 1: api.md, bff.md, cli.md
├── checklists/
└── tasks.md             # fase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
package.json                 # workspaces, scripts build/lint/format:check/test, stack:*
.prettierrc.json
.env.example
scripts/
└── stack.sh
services/
├── docker-compose.yml       # db (entregado) + api + web + nginx
└── nginx/
    └── nginx.conf
apps/api/
├── Dockerfile
├── package.json             # scripts build, start, test, test:e2e, migration:run, load, user:reset-password
├── nest-cli.json · tsconfig.json · tsconfig.build.json · eslint.config.mjs
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── config/              # validación de variables de entorno
│   ├── common/              # filtro global, requestId, formato de fechas, paginación
│   ├── database/            # data-source.ts y migrations/
│   ├── auth/                # controller, service, guards (JWT y roles), decoradores, DTOs
│   ├── users/               # entidad, repositorio, service, hasher, cli/reset-password.ts
│   ├── categories/          # entidades Category y SubCategory, controller, service, repositorio, DTOs, mappers
│   ├── products/            # entidad, controller, service, repositorio, DTOs, mapper
│   ├── load/                # load.main.ts, service, lector CSV, rules/ (puras), import-row entidad y repositorio, resumen
│   └── health/              # controller y service
└── test/                    # e2e con supertest
apps/web/
├── Dockerfile
├── package.json · next.config.ts · tsconfig.json · eslint.config.mjs
└── src/
    ├── proxy.ts             # redirige a /login sin sesión
    ├── app/
    │   ├── layout.tsx · page.tsx
    │   ├── login/page.tsx
    │   ├── products/        # page.tsx, new/, [id]/, [id]/edit/
    │   └── bff/             # auth/login, auth/logout, [...path] (proxy a la API)
    ├── components/          # products/ (tabla, formulario, paginación, eliminar) y ui/
    └── lib/                 # config, session (cookie), origin, api-server, bff-client, tipos
```

**Structure Decision**: monorepo de npm workspaces con `apps/api` y `apps/web`, infraestructura en
`services/` y scripts en `scripts/`, como fija `CLAUDE.md`. La API se organiza por módulos de
dominio; la web concentra el acceso a datos en `lib/` y en `app/bff/`.

## Orden de implementación

Cada fase termina con compilación, lint y pruebas en verde, `/simplify` en las fases de API y push.

1. **Base**: workspaces, TypeScript, ESLint, Prettier, Jest; `.env.example`; `stack.sh` con db.
2. **API, carga (HU-01)**: migraciones, entidades, reglas de clasificación con pruebas, servicio de
   carga transaccional, usuarios sembrados, `npm run load`.
3. **API, autenticación (HU-03)**: config validada, login, guards, filtro global, requestId,
   restablecimiento de contraseña.
4. **API, productos y categorías (HU-02, HU-04)**: endpoints, validación, auditoría, paginación,
   e2e.
5. **API, salud (HU-E2)**: `/health` y Dockerfile de la API con healthcheck.
6. **Web (HU-02, HU-03, HU-04, HU-E3)**: BFF, proxy, login/logout, listado, detalle, formulario
   con selección dependiente, eliminación; `/impeccable polish`.
7. **Stack completo**: Dockerfile de la web, nginx, compose y `stack.sh` completo.
8. **Entrega**: README (comandos y sustituciones), `ia/README.md`, `/code-review` y
   `/security-review`.

Contingencia: si las fases 6 y 7 no caben en el tiempo, `stack.sh up` levanta solo db, migra y
carga (research §11).

## Complexity Tracking

Sin violaciones de la constitución que justificar.
