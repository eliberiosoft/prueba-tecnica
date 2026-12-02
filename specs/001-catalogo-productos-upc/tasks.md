---

description: "Lista de tareas del Catálogo de Productos UPC"
---

# Tasks: Catálogo de Productos UPC

**Input**: Design documents from `specs/001-catalogo-productos-upc/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: obligatorias (Const. XII y HU-E1). Cada tarea incluye las pruebas de las reglas que
implementa y van en el mismo commit; la fase 7 solo completa huecos y documenta el comando.

**Organization**: 8 fases en el orden pedido por el usuario. Cada tarea dura entre 10 y 20 minutos y
termina en un commit con el mensaje indicado. Antes de cada commit: compila, pasan lint, Prettier y
las pruebas. Ningún commit mezcla `apps/api`, `apps/web` y `services/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia de spec.md: US1 = HU-01 carga, US2 = HU-03 autenticación, US3 = HU-02
  gestión, US4 = HU-04 manager, US5 = arranque con un comando, US6 = HU-E1 pruebas, US7 = HU-E2
  salud, US8 = HU-E3 selección dependiente

## Path Conventions

- API: `apps/api/src/`, pruebas unitarias junto al código (`*.spec.ts`), e2e en `apps/api/test/`
- Web: `apps/web/src/`, pruebas de `lib/` junto al código (`*.test.ts`)
- Infraestructura: `services/`; scripts: `scripts/`

---

## Phase 1: Base

**Purpose**: `apps/api` y `apps/web` dentro del workspace, API conectada a la db, ESLint y Prettier.

- [X] T001 Configurar la raíz: en `package.json` agregar los scripts `build`, `lint`,
  `format:check` y `test` que recorren los workspaces (`--workspaces --if-present`); crear
  `.prettierrc.json` (comillas simples, coma final, ancho 100) y `.prettierignore`; actualizar
  `.env.example` con `JWT_SECRET=cambiar-por-secreto-aleatorio`, `JWT_EXPIRES_IN=1h`,
  `NGINX_PORT=80`, `PUBLIC_ORIGIN=http://localhost`, `API_INTERNAL_URL=http://localhost:3000`,
  `CSV_PATH=../../data/productos.csv` y `NODE_ENV=development`, sin secretos reales.
  Commit: `chore(root): configurar scripts del workspace, Prettier y variables de ejemplo`
- [X] T002 [P] Crear `apps/api` con NestJS 12 y TypeScript ~6.0 (`strict: true`): `package.json`
  (scripts `build`, `start`, `start:dev`, `lint`, `test`, `test:e2e`), `nest-cli.json`,
  `tsconfig.json`, `tsconfig.build.json`, `eslint.config.mjs` (typescript-eslint con
  `no-explicit-any: error` y prettier), Jest con ts-jest; `src/main.ts` en el puerto 3000 con
  `ValidationPipe({ whitelist: true, transform: true })` y `src/app.module.ts`.
  Commit: `chore(api): crear proyecto NestJS con TypeScript strict, ESLint y Jest`
- [X] T003 Validar la configuración y conectar TypeORM: `apps/api/src/config/env.validation.ts`
  (clase con class-validator: `DATABASE_URL`, `JWT_SECRET` de al menos 32 caracteres,
  `JWT_EXPIRES_IN`, `PORT`, `CSV_PATH`; si falla, la API no arranca),
  `apps/api/src/database/data-source.ts` (PostgreSQL, `synchronize: false`, migraciones en
  `dist/database/migrations/*.js`) y `TypeOrmModule.forRootAsync` en `app.module.ts`. Prueba
  `env.validation.spec.ts` (secreto corto o variable ausente → error). Verificar contra
  `docker compose --env-file .env -f services/docker-compose.yml up -d db`.
  Commit: `feat(api): validar configuración al arrancar y conectar TypeORM a PostgreSQL`
- [X] T004 [P] Crear `apps/web` con Next.js 16 (App Router), React 19 y TypeScript ~6.0 `strict`:
  `next.config.ts` con `output: 'standalone'` y `outputFileTracingRoot` en la raíz, puerto 3001
  (`next dev -p 3001`, `next start -p 3001`), `eslint.config.mjs` (eslint-config-next y prettier),
  Jest con ts-jest para `src/lib`, y `src/lib/config.ts` que valida `API_INTERNAL_URL` y
  `PUBLIC_ORIGIN` al cargar, con su prueba `config.test.ts`.
  Commit: `chore(web): crear proyecto Next.js standalone con ESLint y Jest`

**Checkpoint**: `npm run build`, `npm run lint`, `npm test` en verde; la API arranca y se conecta.
Push y esperar revisión.

---

## Phase 2: User Story 1 - Estructura del catálogo y carga inicial (HU-01, P1) 🎯 MVP

**Goal**: modelo en PostgreSQL por migraciones y carga del CSV como siembra transaccional.

**Independent Test**: `npm run migration:run -w apps/api && npm run load -w apps/api` sobre la base
vacía informa 5 categorías, 17 subcategorías, 109 productos y 11 rechazadas; repetir la carga
informa 0 nuevos.

- [X] T005 [US1] Crear entidades y la migración inicial según data-model.md:
  `apps/api/src/categories/category.entity.ts` (`code` `varchar(20)` PK, `name` `varchar(100)`),
  `apps/api/src/categories/subcategory.entity.ts` (`code` `varchar(30)` PK, `category_code` FK
  obligatorio, `CHECK (code LIKE category_code || '-%')`),
  `apps/api/src/products/product.entity.ts` (`id` identidad, `upc_code` `varchar(12)` `UNIQUE` y
  `CHECK (upc_code ~ '^[0-9]{12}$')`, `upc_description` `varchar(255)` opcional,
  `subcategory_code` FK obligatorio, `source_id` `integer` opcional no único, `date_added` y
  `updated_date` `timestamptz` obligatorios, `added_by` y `modified_by` `varchar(100)`
  obligatorios; índices por `subcategory_code` y `(updated_date DESC, id DESC)`),
  `apps/api/src/load/import-row.entity.ts` (`fingerprint` `char(64)` `UNIQUE`, `line_number`,
  `raw` `text`, `source_id` `varchar(50)` opcional, `status` con `CHECK` en `LOADED`,
  `NORMALIZED`, `WARNING`, `REJECTED`, `reasons` `text[]`, `product_id` FK `ON DELETE SET NULL`,
  `processed_at`), `apps/api/src/users/user.entity.ts` (`username` `varchar(100)` `UNIQUE`,
  `password_hash` `varchar(255)`, `role` con `CHECK` en `admin`, `manager`, `created_at`),
  `apps/api/src/users/role.enum.ts` y `apps/api/src/database/migrations/<timestamp>-InitialSchema.ts`;
  script `migration:run` en `apps/api/package.json`.
  Commit: `feat(api): crear entidades y migración inicial del catálogo (HU-01)`
- [X] T006 [P] [US1] Leer el CSV con texto crudo y huella: `apps/api/src/load/csv-reader.ts`
  (`csv-parse/sync` con `raw`, `info`, `relax_column_count`, `bom`, `skip_empty_lines`; devuelve
  línea, texto crudo y campos; valida el encabezado) y `apps/api/src/load/fingerprint.ts`
  (`sha256(raw + "\u0000" + aparición)`). Pruebas: 120 filas del `data/productos.csv` real, la fila
  de 10 columnas se conserva, las dos copias idénticas tienen huellas distintas y estables.
  Commit: `feat(api): leer el CSV con texto crudo y huella por fila (HU-01)`
- [X] T007 [P] [US1] Reglas por fila y normalización en `apps/api/src/load/rules/row-rules.ts`,
  `apps/api/src/load/rules/normalize.ts`, `apps/api/src/load/rules/upc.ts` (12 dígitos y dígito
  verificador) y `apps/api/src/common/dates/utc-date.ts` (regex
  `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$` y fecha existente; formateo sin milisegundos). Rechazos:
  columnas, categoría o subcategoría vacía, Id no entero, UPC inválido, fecha inválida, prefijo
  distinto. Avisos: dígito verificador, descripción vacía, modificación anterior al alta.
  Normalización: espacios y mayúsculas. Una prueba por regla con su fila de ejemplo (Id 103, 104,
  105, 106, 107, 108, 111, 112, 113, 114, 115, 116, 117, 118); ningún Id en el código.
  Commit: `feat(api): validar y normalizar cada fila del CSV (HU-01)`
- [X] T008 [US1] Reglas entre filas y clasificador en `apps/api/src/load/rules/file-rules.ts`
  (copia exacta de una fila anterior; UPC usado por una fila anterior válida; sourceId repetido
  con contenido distinto → aviso en todas) y `apps/api/src/load/rules/row-classifier.ts` (acumula
  motivos; estado por gravedad rechazo > aviso > normalización > cargada; UPC presente en el
  catálogo → rechazo, solo filas nuevas). Prueba con el CSV real: 102 `LOADED`, 2 `NORMALIZED`,
  5 `WARNING`, 11 `REJECTED`, 5 categorías y 17 subcategorías por prefijo, sin depender del orden.
  Commit: `feat(api): clasificar las filas del archivo completo (HU-01)`
- [X] T009 [US1] Servicio de carga transaccional: `apps/api/src/load/load.service.ts` (una
  transacción; procesa solo huellas nuevas; inserta categorías, subcategorías, productos con la
  auditoría del CSV y filas de origen; siembra `admin@prueba.local`/`Admin123!` (admin) y
  `manager@prueba.local`/`Manager123!` (manager) solo si no existen),
  `apps/api/src/load/import-rows.repository.ts`, `apps/api/src/load/load-summary.ts`,
  `apps/api/src/users/users.repository.ts`, `apps/api/src/users/password-hasher.service.ts`
  (argon2id) y los métodos de inserción en los repositorios de categorías y productos. Pruebas con
  repositorios en memoria: primera carga 5/17/109/11; segunda carga 0 nuevos; producto eliminado o
  editado no se recrea ni se pisa; fallo a mitad → nada se guarda.
  Commit: `feat(api): carga transaccional como siembra idempotente por huella (HU-01)`
- [X] T010 [US1] Comando de carga: `apps/api/src/load/load.module.ts` y
  `apps/api/src/load/load.main.ts` (`NestFactory.createApplicationContext`, lee `CSV_PATH`,
  imprime el resumen de contracts/cli.md, código 1 si falla); script `load` en
  `apps/api/package.json`. Verificar contra la db de compose: migrar, cargar dos veces y comprobar
  los conteos de quickstart.md §2.
  Commit: `feat(api): comando de carga con resumen de filas (HU-01)`

**Checkpoint**: carga verificada contra PostgreSQL. `/simplify` sobre lo cambiado, push y esperar
revisión.

---

## Phase 3: User Story 2 - Autenticación y roles (HU-03, P1)

**Goal**: login seguro, guards globales y restablecimiento de contraseña.

**Independent Test**: `POST /auth/login` con admin devuelve `{ accessToken }`; credenciales
erróneas devuelven el mismo 401; sin token, 401; manager escribiendo, 403.

- [X] T011 [US2] Login: `apps/api/src/auth/auth.module.ts` (`JwtModule` con `algorithm: 'HS256'` y
  `expiresIn` de la config), `apps/api/src/auth/dto/login.dto.ts`,
  `apps/api/src/auth/dto/access-token.dto.ts`, `apps/api/src/auth/auth.service.ts` (verifica con
  argon2; si el usuario no existe verifica contra un hash fijo; mensaje único "Usuario o contraseña
  incorrectos"; payload `{ sub, username, role }`) y `apps/api/src/auth/auth.controller.ts`
  (`POST /auth/login`). Pruebas: login correcto, usuario inexistente y contraseña errónea con el
  mismo 401, token HS256 que expira en 1 h.
  Commit: `feat(auth): login por POST con JWT HS256 de una hora (HU-03)`
- [X] T012 [US2] Guards globales: `apps/api/src/auth/jwt-auth.guard.ts` (Bearer; verifica con
  `algorithms: ['HS256']`; respeta `@Public()`), `apps/api/src/auth/roles.guard.ts`,
  `apps/api/src/auth/decorators/public.decorator.ts`, `roles.decorator.ts` y
  `current-user.decorator.ts`, registrados como `APP_GUARD`. Pruebas: sin token, token mal firmado,
  `alg: none`, token expirado → 401; manager en ruta `@Roles(Role.Admin)` → 403; admin → pasa.
  Commit: `feat(auth): guard JWT global y control de roles (HU-03, HU-04)`
- [X] T013 [P] [US2] Restablecimiento: `apps/api/src/users/users.service.ts` (`resetPassword`,
  mínimo 8 caracteres) y `apps/api/src/users/cli/reset-password.ts` (pide la contraseña dos veces
  sin mostrarla o la lee de stdin; usuario inexistente → código 1 sin cambios); script
  `user:reset-password` en `apps/api/package.json`. Pruebas del servicio: cambia el hash, la
  anterior deja de valer, usuario inexistente falla.
  Commit: `feat(users): comando de soporte para restablecer contraseñas (HU-03)`

**Checkpoint**: `/simplify`, push y esperar revisión.

---

## Phase 4: User Story 3 y 4 - Gestión de productos en la API (HU-02, HU-04, P1)

**Goal**: CRUD de productos, consulta de categorías y errores uniformes.

**Independent Test**: los escenarios de contracts/api.md con curl: 200, 201, 204, 400, 401, 403,
404, 409 y 500 con `requestId`.

- [X] T014 [US3] Errores: `apps/api/src/common/request-id/request-id.middleware.ts` (usa
  `X-Request-Id` válido o genera UUID; lo devuelve en el header),
  `apps/api/src/common/filters/all-exceptions.filter.ts` (`{ statusCode, message, errors?,
  requestId }`; error desconocido → 500 "Ocurrió un error inesperado" y detalle solo en el log) y
  `exceptionFactory` del `ValidationPipe` con `errors: [{ field, message }]` en español. Pruebas:
  formato de 400, 404 y 500, y que el 500 no expone el mensaje interno.
  Commit: `feat(api): filtro global de errores con requestId (HU-02)`
- [X] T015 [P] [US3] Categorías de solo lectura: `apps/api/src/categories/categories.repository.ts`,
  `categories.service.ts`, `categories.controller.ts`, `dto/category-response.dto.ts`,
  `dto/subcategory-response.dto.ts`, `category.mapper.ts` y `categories.module.ts`;
  `GET /categories` y `GET /categories/:categoryCode/subcategories` (404 si la categoría no
  existe), ordenados por código. Pruebas del servicio y del mapper.
  Commit: `feat(categories): consultar categorías y subcategorías (HU-02)`
- [X] T016 [US3] Consulta de productos: `apps/api/src/products/products.repository.ts` (paginado,
  orden `updated_date DESC, id DESC`), `dto/product-response.dto.ts`, `dto/product-page.dto.ts`,
  `dto/product-query.dto.ts` (`page` ≥ 1 por defecto 1; `pageSize` 1–100 por defecto 20),
  `product.mapper.ts` (fechas sin milisegundos), `products.service.ts`, `products.controller.ts`
  y `products.module.ts`; `GET /products` y `GET /products/:id` (`ParseIntPipe`; 404 "El producto
  no existe"). Pruebas: paginación, 404, formato de fechas y que no se devuelve la entidad.
  Commit: `feat(products): listar paginado y consultar el detalle (HU-02, HU-04)`
- [X] T017 [US3] Crear y editar: `apps/api/src/products/dto/product-input.dto.ts` (`upcCode`
  obligatorio de exactamente 12 dígitos; `upcDescription` opcional hasta 255 caracteres con trim;
  `categoryCode` y `subCategoryCode` obligatorios) y reglas en `products.service.ts`: categoría o
  subcategoría inexistente o de otra categoría → 400; UPC duplicado → 409 "El código UPC ya
  existe" (y `23505` traducido en el repositorio); auditoría con la hora UTC y el `username` del
  token. `POST /products` (201) y `PUT /products/:id` con `@Roles(Role.Admin)`. Pruebas de cada
  regla, incluida la auditoría enviada por el cliente que se ignora.
  Commit: `feat(products): crear y editar con UPC único y auditoría de la API (HU-02)`
- [X] T018 [US4] Eliminar y e2e: `DELETE /products/:id` (204; 404) con `@Roles(Role.Admin)` en
  `products.controller.ts`, y `apps/api/test/products.e2e-spec.ts` con supertest y repositorios
  sustituidos: 401 sin token, 403 de manager en POST/PUT/DELETE, 400 con campo indicado, 404, 409,
  500 con `requestId`, campos `token` y de auditoría ignorados, sin cabeceras CORS,
  `GET /products/:id/delete` inexistente.
  Commit: `feat(products): eliminar con DELETE y pruebas e2e del contrato (HU-02, HU-04)`

**Checkpoint**: `/simplify`, push y esperar revisión.

---

## Phase 5: Front (HU-02, HU-03, HU-04, HU-E3)

**Goal**: interfaz con sesión en cookie, CRUD para admin y solo lectura para manager.

**Independent Test**: con `npm run start:dev -w apps/api` y `npm run dev -w apps/web`, recorrer
quickstart.md §3, §4 y §5 en el navegador.

- [X] T019 [US2] BFF y sesión: `apps/web/src/lib/session.ts` (opciones de la cookie `session`:
  `httpOnly`, `sameSite: 'strict'`, `secure` si `PUBLIC_ORIGIN` es https, `maxAge` según `exp`;
  lectura del payload decodificando el JWT sin dependencias; ver research.md §3), `apps/web/src/lib/origin.ts`,
  `apps/web/src/lib/api-server.ts`, `apps/web/src/app/bff/auth/login/route.ts`,
  `apps/web/src/app/bff/auth/logout/route.ts` y `apps/web/src/app/bff/[...path]/route.ts`
  (solo `products` y `categories`; Bearer desde la cookie; 401 de la API borra la cookie; escritura
  con `Origin` distinto → 403). Pruebas de `session`, `origin` y la lista de rutas permitidas.
  Commit: `feat(web): BFF con cookie httpOnly, verificación de Origin y proxy a la API (HU-03)`
- [X] T020 [US2] Login y logout: `apps/web/src/proxy.ts` (sin cookie → `/login`; con cookie en
  `/login` → `/products`), `apps/web/src/lib/bff-client.ts` (401 → `/login?expirada=1`),
  `apps/web/src/app/login/page.tsx`, `apps/web/src/components/auth/login-form.tsx`,
  `apps/web/src/components/auth/logout-button.tsx` y `apps/web/src/app/layout.tsx` con el usuario
  y el rol de la sesión.
  Commit: `feat(web): pantalla de login, logout y redirección sin sesión (HU-03)`
- [X] T021 [US4] Tabla: `apps/web/src/app/products/page.tsx` (Server Component, página por query),
  `apps/web/src/components/products/product-table.tsx` (UpcDescription, UpcCode, Categoría,
  SubCategoría, fecha de alta y de modificación) y `pagination.tsx`; botones crear, editar y
  eliminar solo para admin; `apps/web/src/app/page.tsx` redirige a `/products`.
  Commit: `feat(web): tabla paginada de productos según el rol (HU-02, HU-04)`
- [X] T022 [US3] Detalle y eliminación: `apps/web/src/app/products/[id]/page.tsx` y
  `apps/web/src/components/products/product-detail.tsx` (todos los campos; 404 con mensaje claro),
  `apps/web/src/components/products/delete-product-button.tsx` (diálogo de confirmación propio
  con el elemento `<dialog>` nativo, accesible y sin dependencias, en lugar de `window.confirm`; al confirmar, `DELETE` y listado actualizado) usado en la tabla y en el
  detalle.
  Commit: `feat(web): detalle de producto y eliminación con confirmación (HU-02)`
- [X] T023 [US8] Formulario: `apps/web/src/components/products/product-form.tsx` (obligatorios
  validados antes de enviar; errores 400 junto al campo y 409 en el UPC; confirmación y vuelta al
  listado), `apps/web/src/components/products/category-subcategory-select.tsx` (al cambiar la
  categoría recarga sus subcategorías y limpia la selección), `apps/web/src/app/products/new/page.tsx`
  y `apps/web/src/app/products/[id]/edit/page.tsx` (manager → redirige a `/products`).
  Commit: `feat(web): formulario de producto con selección dependiente (HU-02, HU-E3)`
- [X] T024 [US3] Ejecutar `/impeccable polish apps/web` en modo Operate (app interna), máximo
  15 minutos y sin rediseñar; aplicar solo ajustes en `apps/web/src/`.
  Commit: `style(web): pulir la interfaz interna (HU-02)`

**Checkpoint**: push y esperar revisión.

---

## Phase 6: Infraestructura (arranque con un comando y HU-E2)

**Goal**: todo el stack con `./scripts/stack.sh up` y salud monitoreada.

**Independent Test**: en un clon limpio con Docker encendido, quickstart.md §1 y §6.

- [X] T025 [US7] Salud y contenedor de la API: `apps/api/src/health/health.service.ts`
  (`SELECT 1`), `health.controller.ts` (`GET /health` `@Public()`; 200
  `{ status: 'ok', database: 'ok' }`; 503 `{ status: 'error', database: 'down' }`) y
  `health.module.ts`, con pruebas; `apps/api/Dockerfile` multietapa sobre `node:22-bookworm-slim`
  (contexto en la raíz, `npm ci` del workspace, `nest build`, etapa final con dependencias de
  producción y usuario `node`) y `.dockerignore` en la raíz.
  Commit: `feat(health): endpoint /health y Dockerfile de la API (HU-E2)`
- [ ] T026 [P] [US5] `apps/web/Dockerfile` multietapa: build standalone y etapa final con
  `.next/standalone`, `.next/static` y `public`, `node apps/web/server.js`, puerto 3001, usuario
  `node`.
  Commit: `build(web): Dockerfile standalone del Front`
  **Fuera del alcance de esta entrega** (decisión del usuario por tiempo; research.md §12).
- [ ] T027 [US5] Compose y nginx: en `services/docker-compose.yml` conservar `db` tal cual y
  agregar `api` (build, `DATABASE_URL` hacia `db`, `/data` de solo lectura, puerto 3000,
  healthcheck `/health`), `web` (build, `API_INTERNAL_URL=http://api:3000`, `PUBLIC_ORIGIN`,
  puerto 3001, healthcheck) y `nginx` (puerto `${NGINX_PORT:-80}`, depende de api y web sanos);
  `services/nginx/nginx.conf` con `/` → `web:3001`, `/api/` → `api:3000/` sin el prefijo,
  `server_tokens off`, `X-Request-Id $request_id`, `X-Forwarded-*` y las cabeceras de
  research.md §9.
  Commit: `build(services): agregar api, web y nginx al compose con cabeceras de seguridad (HU-E2)`
  **Parcial:** el servicio `api` con healthcheck `/health` se agregó con T025. Los servicios `web` y
  `nginx` y `services/nginx/nginx.conf` quedan **fuera del alcance de esta entrega** (research.md §12).
- [X] T028 [US5] `scripts/stack.sh` según contracts/cli.md (bash 3.2, `set -euo pipefail`;
  `up|down|reset|logs|load`; verifica Docker; prepara `.env` y regenera `JWT_SECRET` con
  `openssl rand -hex 32` si está vacío, es el marcador o es igual al de `.env.example`; espera
  servicios sanos; migra; carga; imprime URL, credenciales y resumen) y los atajos `stack:up`,
  `stack:down` y `stack:reset` en el `package.json` raíz. Verificar `up` dos veces y `reset`.
  Commit: `feat(scripts): levantar, cargar y reiniciar todo el stack con un comando`

**Checkpoint**: quickstart.md §1, §2, §6 y §7 verificados. Push y esperar revisión.

---

## Phase 7: User Story 6 - Pruebas automatizadas (HU-E1, P2)

**Goal**: cubrir lo que pide HU-E1 y documentar el comando.

**Independent Test**: `npm test` en la raíz ejecuta y pasa todas las pruebas.

- [ ] T029 [US6] Revisar la cobertura contra la User Story 6 (obligatorios, UPC único y válido,
  pertenencia de subcategoría, login con 401 único, roles y cada regla de la carga) y agregar las
  pruebas que falten en `apps/api/src/**/*.spec.ts` o `apps/api/test/`; documentar `npm test` y
  `npm run test:e2e -w apps/api` en la sección "Pruebas" de `README.md`.
  Commit: `test(api): completar pruebas de reglas de negocio y documentar el comando (HU-E1)`

**Checkpoint**: push y esperar revisión.

---

## Phase 8: Documentación y entrega

**Purpose**: README e `ia/` listos para el evaluador.

- [X] T030 Completar `README.md` (requisitos, levantar con `./scripts/stack.sh up`, carga y su
  resumen, credenciales, ejemplo de login con curl, restablecer contraseña, supuestos y la tabla de
  sustituciones de spec.md "Diferencias con el PDF") y `ia/README.md` (herramientas y flujo; la
  tabla "Qué acepté, modifiqué y descarté" se completa preguntando al usuario, sin inventar).
  Commit: `docs: documentar arranque, decisiones y uso de IA`

**Checkpoint**: `/code-review` y `/security-review`; cada corrección en su propio commit. Push final
y esperar revisión.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Fase 1 (Base)**: sin dependencias; bloquea todo lo demás.
- **Fase 2 (HU-01)**: después de la fase 1. Crea las entidades y los usuarios que usan las demás.
- **Fase 3 (HU-03)**: después de la fase 2 (usuarios y hasher).
- **Fase 4 (HU-02 API)**: después de la fase 3 (guards y `@Roles`).
- **Fase 5 (Front)**: después de la fase 4 (contrato de la API).
- **Fase 6 (Infraestructura)**: después de la fase 5; T025 solo necesita la fase 4.
- **Fase 7 (HU-E1)**: después de las fases de API.
- **Fase 8 (Entrega)**: al final.

### Within Each Phase

- T002 y T004 en paralelo tras T001; T003 tras T002.
- T006 y T007 en paralelo tras T005; T008 tras ambos; T009 tras T008; T010 tras T009.
- T013 en paralelo con T012 tras T011.
- T015 en paralelo con T014; T016 → T017 → T018.
- T019 → T020 → T021 → T022 → T023 → T024.
- T026 en paralelo con T025; T027 tras ambos; T028 tras T027.

### Parallel Opportunities

- T002 ∥ T004 (proyectos distintos).
- T006 ∥ T007 (lector y reglas por fila).
- T012 ∥ T013 (guards y comando de soporte).
- T014 ∥ T015 (errores y categorías).
- T025 ∥ T026 (API y web).

---

## Parallel Example: User Story 1

```bash
Task: "T006 Leer el CSV con texto crudo y huella en apps/api/src/load/csv-reader.ts"
Task: "T007 Reglas por fila y normalización en apps/api/src/load/rules/row-rules.ts"
```

---

## Implementation Strategy

### MVP First

1. Fases 1 y 2: base y carga (HU-01) verificadas contra PostgreSQL.
2. Fases 3 y 4: API completa y protegida (HU-03, HU-02, HU-04).
3. Fase 5: Front.
4. Contingencia (research.md §11): si falta tiempo para la fase 6 completa, `stack.sh up` levanta
   solo `db`, migra y carga, y el README explica cómo correr API y web en local.

### Incremental Delivery

Cada fase termina con push y revisión del usuario antes de seguir.

---

## Notes

- Un commit por tarea con el mensaje indicado; sin squash ni amend.
- Las tareas sin historia (base, Dockerfile de la web, `stack.sh`, documentación) no llevan sufijo
  `(HU-XX)` porque no corresponden a una historia del PDF.
- Al cerrar cada fase de API: `/simplify`. Prompts del usuario en `ia/prompts/`; si cambian spec,
  plan o tareas, se copian a `ia/planes/`.
