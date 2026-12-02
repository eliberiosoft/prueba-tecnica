# Research: Catálogo de Productos UPC

Decisiones de la fase 0. Versiones consultadas en el registro de npm el 2026-12-01.

## 1. Versiones compatibles con Node 22

- **Decisión**: Node 22 LTS. API: NestJS 11 (`@nestjs/core`, `@nestjs/testing`, `@nestjs/typeorm` 11,
  `@nestjs/jwt` 11, `@nestjs/config` 4) con TypeScript ~5.9; TypeORM 0.3.x (0.3.31) con `pg` 8;
  class-validator 0.15 y class-transformer 0.5; argon2 0.45; csv-parse 7. Web: Next.js 16 con React 19
  y TypeScript ~6.0. ESLint 10 con typescript-eslint; Prettier 3; Jest 30 con ts-jest 29;
  supertest 7.
- **Razón**: todas declaran soporte para Node 22. TypeScript 7 (última) queda fuera porque
  typescript-eslint exige `<6.1.0` y ts-jest `<7`.
- **Corrección durante la implementación (2026-12-01)**: el plan elegía NestJS 12, pero esa línea se
  publica solo como ESM y Jest solo puede cargar ESM desde CommonJS a partir de Node 24.9. Con Node
  22, las pruebas no podían importar `@nestjs/common`. La API usa la línea 11 (CommonJS), que sigue
  vigente, y TypeScript 5.9, la versión que trae su CLI, para compilar y verificar tipos con el mismo
  compilador.
- **Alternativas**: NestJS 12 con Node 24 (contradice el PDF, que fija Node 20 o 22); transformar el
  ESM de `node_modules` con Babel en Jest (frágil); TypeORM 1.x (0.3 tiene más documentación y uso);
  TypeScript 7 (rompe lint y pruebas).

## 2. Middleware de Next.js 16

- **Decisión**: el "middleware" que redirige a `/login` se implementa en `src/proxy.ts`, el nombre
  que usa Next.js 16 para el antiguo `middleware.ts`. Solo comprueba si existe la cookie de sesión.
- **Razón**: en Next.js 16 `middleware.ts` está obsoleto; la función es la misma.
- **Alternativas**: Next.js 15 con `middleware.ts` (versión anterior sin necesidad).

## 3. Sesión, cookie y BFF

- **Decisión**: `POST /bff/auth/login` llama a `POST /auth/login` de la API, guarda el
  `accessToken` en la cookie `session` (`httpOnly`, `SameSite=Strict`, `Path=/`, `Max-Age` igual a
  la vigencia del token) y responde solo `{ username, role }`. `POST /bff/auth/logout` borra la
  cookie. `/bff/[...path]` reenvía a `API_INTERNAL_URL` con `Authorization: Bearer`, solo para las
  rutas permitidas (`products`, `categories`). Si la API responde 401, el BFF borra la cookie y
  responde 401; el cliente redirige a `/login?expirada=1`.
- **Secure**: la cookie lleva `Secure` cuando `PUBLIC_ORIGIN` usa `https`. El entorno de evaluación
  es `http://localhost`, donde algunos navegadores descartan cookies `Secure`; un despliegue de
  producción usa `https` y la marca se activa sola.
- **Rol en la UI**: los Server Components leen el rol y el usuario decodificando el payload del
  token en el servidor, solo para mostrar u ocultar opciones. La autorización real la hace la API.
  Corrección durante la implementación: jose 6 es solo ESM y Jest no lo carga en Node 22 (el mismo
  problema de NestJS 12, §1), así que `apps/web/src/lib/session.ts` decodifica el payload sin
  dependencias y valida su forma.
- **Proxy de navegación**: además de comprobar que la cookie exista, descarta una cookie con `exp`
  vencido, y no intercepta `/bff/**` (si redirigiera un fetch a la página de login, el cliente no
  recibiría el 401 del BFF).
- **Origin**: toda escritura en `/bff` exige `Origin` igual a `PUBLIC_ORIGIN`; si falta o difiere,
  403.
- **Alternativas**: guardar el rol en una segunda cookie legible (duplica estado); NextAuth (más
  dependencia de la necesaria).

## 4. Autenticación en la API

- **Decisión**: `JwtModule` con `algorithm: 'HS256'`, `expiresIn: '1h'` y verificación con
  `algorithms: ['HS256']`. `JwtAuthGuard` global con decorador `@Public()` para login y health;
  `RolesGuard` global con `@Roles(Role.Admin)` en las escrituras. Payload: `sub`, `username`,
  `role`.
- **Mensaje 401 único**: si el usuario no existe se verifica igualmente contra un hash argon2 fijo,
  para que el tiempo de respuesta no revele si existe.
- **Contraseñas**: argon2id con los parámetros por defecto de la librería.
- **Restablecimiento**: `npm run user:reset-password -w apps/api -- <usuario>` pide la contraseña
  nueva dos veces sin mostrarla (o la lee de stdin si no hay terminal), para que no quede en el
  historial del shell. Mínimo 8 caracteres.
- **Alternativas**: Passport (capa extra para un único esquema Bearer); contraseña como argumento
  (queda en el historial).

## 5. Carga del CSV

- **Lectura**: `csv-parse/sync` con `raw: true`, `info: true`, `relax_column_count: true`, `bom: true`,
  `skip_empty_lines: true`. Así se obtienen el texto crudo y la línea de cada fila, incluidas las de
  columnas de más (Id 118), sin perderlas.
- **Huella**: `sha256(textoCrudo + "\u0000" + númeroDeAparición)`, donde el número de aparición
  cuenta las filas con texto crudo idéntico (las dos copias del Id 2 son 1 y 2). No depende del Id
  ni de la línea.
- **Clasificación**: funciones puras en `load/rules/`, sin acceso a base de datos:
  1. reglas por fila (columnas, obligatorios, Id entero, formato de UPC, fechas, prefijo);
  2. normalización (espacios, mayúsculas en códigos);
  3. reglas entre filas sobre el archivo completo (copia exacta, UPC usado antes por una fila
     válida, sourceId repetido con contenido distinto: aviso en todas);
  4. avisos por fila (dígito verificador, descripción vacía, modificación antes del alta);
  5. contra el catálogo, solo para filas nuevas: UPC que ya existe → rechazo.
  Una fila acumula todos sus motivos. Las reglas entre filas se evalúan siempre sobre el archivo
  completo, para que una segunda carga clasifique igual.
- **Fechas**: regex `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$` y comprobación de que la fecha existe
  (convertir y volver a formatear da el mismo texto; el 30 de febrero falla).
- **Transacción**: toda la carga (usuarios, categorías, subcategorías, productos, filas de origen)
  en una sola transacción; si algo falla no queda nada a medias. Inserciones de catálogo con
  `ON CONFLICT DO NOTHING`.
- **Comando**: `npm run load -w apps/api` ejecuta `dist/load/load.main.js`, que crea un contexto de
  Nest sin servidor HTTP (`NestFactory.createApplicationContext`). En Docker se ejecuta dentro del
  contenedor de la API con el CSV montado en `/data` (solo lectura).
- **Alternativas**: `COPY` de PostgreSQL a una tabla temporal (no conserva las filas mal formadas
  como texto crudo); endpoint de carga (prohibido por Const. IX).

## 6. Paginación y contrato de productos

- **Decisión**: `GET /products?page=1&pageSize=20` (`pageSize` máximo 100) devuelve
  `{ items, page, pageSize, total }`, ordenado por `updatedDate` descendente y luego `id`. El
  listado del Front recorre todas las páginas con controles anterior/siguiente.
- **Razón**: HU-02 pide ver "todos los productos"; con paginación siguen siendo accesibles todos,
  sin descargar el catálogo entero en cada vista.
- **Filtros (2026-12-01)**: `search`, `categoryCode` y `subCategoryCode` opcionales (contrato en
  contracts/api.md). `search` usa `ILIKE` parametrizado sobre descripción y UPC con `%`, `_` y `\`
  escapados (escape por defecto de PostgreSQL; `src/database/like-pattern.ts`); los códigos se
  comparan por igualdad tras pasarlos a mayúsculas. Los filtros se aplican antes de paginar y el
  total los refleja. La web guarda el estado de la tabla en la URL.
- **Edición**: solo `PUT /products/:id` (reemplazo completo) con `upcCode`, `categoryCode` y
  `subCategoryCode` obligatorios. El PDF acepta "PUT / PATCH"; un único método evita dos contratos.
- **Campos ignorados**: `ValidationPipe` con `whitelist: true` y `transform: true` descarta campos no
  declarados (auditoría, `token`) sin error, como pide FR-028. Como la API ya no recibe fechas, el
  caso límite de fechas con milisegundos no se presenta.

## 7. Errores y requestId

- **Decisión**: middleware que toma `X-Request-Id` de nginx (`$request_id`) si es válido o genera un
  UUID, lo expone en la respuesta y en el log. Filtro global: `HttpException` →
  `{ statusCode, message, errors?, requestId }`; cualquier otro error → 500 con
  "Ocurrió un error inesperado" y el `requestId`, y el detalle completo en el log.
- **Unicidad**: el servicio comprueba el UPC antes de guardar; el repositorio traduce además la
  violación de unicidad de PostgreSQL (`23505`), para la carrera entre dos admins.
- **Errores de dominio (2026-12-01)**: el servicio y el repositorio lanzan `UpcAlreadyExistsError`
  (extiende `DomainError`, sin dependencias de `@nestjs/common`) en lugar de una excepción HTTP. El
  filtro global los traduce con un mapa explícito (`UpcAlreadyExistsError` → 409) y conserva el
  formato con `requestId`; un `DomainError` sin entrada en el mapa responde 500 genérico y se
  registra en el log. Así la capa de negocio no conoce HTTP.

## 8. Configuración y secretos

- **Decisión**: `@nestjs/config` con una clase validada por class-validator; si falta una variable o
  `JWT_SECRET` tiene menos de 32 caracteres, la API no arranca. En la web, un módulo `lib/config.ts`
  valida `API_INTERNAL_URL` y `PUBLIC_ORIGIN` al cargar.
- **`.env.example`**: `JWT_SECRET` con un marcador sin valor real; se agregan `NGINX_PORT`,
  `PUBLIC_ORIGIN` y `API_INTERNAL_URL`.
- **`stack.sh`**: crea `.env` si falta y regenera `JWT_SECRET` (`openssl rand -hex 32`) si está vacío,
  si es el marcador o si es igual al de `.env.example`. Esto cubre el `.env` local actual, copiado
  del paquete.
- **Compose**: la API recibe `DATABASE_URL` apuntando al host `db`; el resto viene del `.env`.

## 9. Contenedores y nginx

- **API**: Dockerfile multietapa sobre `node:22-bookworm-slim` (argon2 usa binarios precompilados para
  glibc; evita compilar en Alpine). Etapa de build: `npm ci` del workspace y `nest build`; etapa final:
  dependencias de producción, `dist/` y `package.json`, usuario `node`. Contexto de build: la raíz
  del repo (lockfile de workspaces).
- **Web**: `output: 'standalone'` con `outputFileTracingRoot` en la raíz; la imagen copia
  `.next/standalone`, `.next/static` y `public`, y arranca `node server.js` desde `apps/web` en el
  puerto 3001 con el usuario `node`.
- **nginx**: `services/nginx/nginx.conf` escucha en el 80 del contenedor, publicado en
  `NGINX_PORT` (por defecto 8088: en macOS el 80 lo ocupa el Apache del sistema; decisión del
  usuario). `/` → `web:3001`; `/api/` → `api:3000/` sin el prefijo. `server_tokens off`; cabeceras
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y
  `Referrer-Policy: strict-origin-when-cross-origin`. Pasa `Host` (con el puerto, para que las
  redirecciones de Next lo conserven), `X-Forwarded-For`, `X-Forwarded-Proto` y `X-Request-Id`. La
  CSP y `Permissions-Policy` que preveía este plan no se agregaron.
- **Puertos**: se publica la API (3000) para revisar con Postman o curl; la web no publica el 3001,
  así que el navegador solo llega por nginx.
- **Healthchecks**: db con `pg_isready` (entregado), api con `/health`, web con su puerto; nginx
  depende de web y api sanos.

## 10. Pruebas

- **Decisión**: Jest en ambos workspaces.
  - API, unitarias: reglas de carga (cada regla con su fila de ejemplo), servicio de carga contra el
    `data/productos.csv` real (5/17/109/11 y segunda ejecución sin inserciones, con repositorio en
    memoria), servicios de productos y auth, guards, mappers y formato de fechas.
  - API, e2e con supertest: app de Nest con repositorios sustituidos; comprueba 401, 403, 400, 404,
    409, 500 con `requestId` y que los campos de auditoría se ignoran.
  - Web: funciones de `lib/` (verificación de `Origin`, opciones de cookie, lista de rutas
    permitidas del proxy).
- **Ayudas de prueba fuera del build (2026-12-01)**: los fixtures de la API viven en
  `apps/api/test/fixtures/`; `tsconfig.build.json` excluye `test/` y `**/*.spec.ts`, de modo que
  `dist/` no contiene fixtures ni specs. El lint (`tsc` + ESLint) sigue verificando `test/`.
- **Comando**: `npm test` en la raíz ejecuta las pruebas de los dos workspaces.
- **Alternativas**: e2e contra PostgreSQL real (más fiel, pero exige base de pruebas y más tiempo).

## 11. Plan de contingencia

- Si no hay tiempo para nginx y la web en contenedores, `stack.sh up` levanta solo `db`, aplica las
  migraciones y ejecuta la carga, y el README indica cómo correr API y web en local.

## 12. Recorte de alcance de la entrega (2026-12-01, resuelto)

- **Resuelto en la rama `feat/docker-nginx`**: T026 y la parte de nginx de T027 se completaron; el
  stack entero corre en Docker y el único origen es `http://localhost:8088` (§9). Lo que sigue es el
  registro del recorte temporal.

- **Decisión del usuario, por tiempo**: T026 (Dockerfile de la web) y la parte de nginx de T027
  (servicios `web` y `nginx` en el compose y `services/nginx/nginx.conf`) quedan fuera de esta
  entrega.
- **Lo que sí se entrega**: el compose levanta `db` y `api` (con healthcheck `/health`);
  `./scripts/stack.sh up` aplica las migraciones, ejecuta la carga y arranca la web con npm en
  `http://localhost:3001` (`API_INTERNAL_URL=http://localhost:3000`,
  `PUBLIC_ORIGIN=http://localhost:3001`).
- **Efecto sobre la constitución (principio IX)**: sin nginx, el navegador usa el origen de la web
  (`http://localhost:3001`), que sigue siendo un único origen: el navegador nunca llama a la API,
  la API no habilita CORS y el BFF rechaza escrituras de otro origen. Lo que falta es el
  endurecimiento que aportaba nginx (cabeceras de seguridad, `server_tokens off`, un solo puerto
  publicado).
- **Pendiente para completar**: T026, los servicios `web` y `nginx` de T027, y ajustar la salida de
  `stack.sh up` a `http://localhost` cuando exista nginx.
