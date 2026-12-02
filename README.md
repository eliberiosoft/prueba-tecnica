# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos UPC: API en NestJS, Front en
Next.js y PostgreSQL. Las instrucciones originales están en `PruebaTecnica_Productos_UPC.pdf`.

## Requisitos

- Docker Desktop (o Docker Engine con Compose v2) encendido.
- Node.js 22 y npm.
- Puertos libres: 8088 (nginx, configurable con `NGINX_PORT` en `.env`), 3000 (API) y 5432
  (PostgreSQL).

## Levantar todo

```bash
./scripts/stack.sh up
```

El comando crea `.env` desde `.env.example` con un `JWT_SECRET` aleatorio (si no existe), construye
y levanta en Docker PostgreSQL, la API, la web y nginx, espera a que estén sanos, aplica las
migraciones, ejecuta la carga del CSV e imprime la URL y el resumen de la carga. nginx es el único
origen del navegador: `/` va a la web y `/api/` a la API.

| URL | Qué es |
|---|---|
| http://localhost:8088 | Web (login), servida por nginx |
| http://localhost:8088/api/health | Estado de la API y de la base, por nginx |
| http://localhost:3000 | API directa, para curl o Postman |

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin: consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager: solo consultar |

| Comando | Qué hace |
|---|---|
| `./scripts/stack.sh up` | Levanta todo; repetirlo no duplica datos |
| `./scripts/stack.sh down` | Detiene todo y conserva los datos |
| `./scripts/stack.sh reset` | Borra los datos y vuelve a levantar todo (conserva el `.env`) |
| `./scripts/stack.sh logs` | Logs de la base, la API, la web y nginx en seguimiento |
| `./scripts/stack.sh load` | Ejecuta la carga del CSV e imprime el resumen |

## Carga inicial

```bash
./scripts/stack.sh load
```

Resumen de la primera carga (las siguientes muestran `nuevas: 0` y no duplican nada):

```text
Carga finalizada
  Categorías:       5 (nuevas: 5)
  Subcategorías:   17 (nuevas: 17)
  Productos:      109 (nuevos: 109)
  Filas leídas:   120 (nuevas: 120)
    cargadas 102 · normalizadas 2 · con aviso 5 · rechazadas 11
```

Las 120 filas se guardan crudas en la tabla `import_rows` con su estado y motivo; ninguna se pierde.
Solo las válidas pasan al catálogo. Las reglas son generales: el código no menciona Ids.

| Id del CSV | Estado | Motivo |
|---|---|---|
| 2 (segunda copia) | Rechazada | Copia exacta de la línea 3 |
| 101 | Rechazada | El UPC 731135748917 ya lo usa la línea 10 (Id 9) |
| 103 | Rechazada | UPC de 11 dígitos (`10433218194`); no se completa con ceros |
| 104 | Rechazada | UPC en notación científica (`4.24E+11`) |
| 105 | Rechazada | UPC con la letra O (`32871O122691`) |
| 112 | Rechazada | La subcategoría LAC-LEC no pertenece a la categoría BEB |
| 113 | Rechazada | Categoría vacía |
| 114 | Rechazada | Subcategoría vacía |
| 115 | Rechazada | Fecha inexistente (`2026-02-30`) |
| 116 | Rechazada | Fecha con otro formato (`15/03/2026 10:00`) |
| 118 | Rechazada | 10 columnas; se esperaban 9 |
| 50 (las dos filas) | Cargada con aviso | Mismo Id de origen en dos productos distintos |
| 106 | Cargada con aviso | Dígito verificador UPC incorrecto |
| 111 | Cargada con aviso | Descripción vacía |
| 117 | Cargada con aviso | Fecha de modificación anterior a la de alta |
| 107 | Normalizada | Se quitaron espacios alrededor del UPC |
| 108 | Normalizada | Códigos de categoría y subcategoría en minúsculas |

Para ver los estados en la base:

```bash
docker exec prueba-upc-db psql -U prueba -d productos_upc -c "select status, count(*) from import_rows group by status order by status"
```

## Probar la API con curl

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin@prueba.local","password":"Admin123!"}' \
  | sed -E 's/.*"accessToken":"([^"]+)".*/\1/')

curl -s "http://localhost:3000/products?page=1&pageSize=2" -H "Authorization: Bearer $TOKEN"
```

## Endpoints de la API

Todas las rutas exigen `Authorization: Bearer <token>`, salvo login y health. Fechas en UTC con
formato `YYYY-MM-DDTHH:mm:ssZ`. Los errores responden `{ statusCode, message, errors?, requestId }`.

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/auth/login` | público | Recibe `{ username, password }` y devuelve `{ accessToken }` (JWT HS256, 1 h) |
| GET | `/products?search=&categoryCode=&subCategoryCode=&page=1&pageSize=20` | admin, manager | Listado paginado `{ items, page, pageSize, total }`; `search` busca en descripción o UPC (máx. 100 caracteres), los códigos se normalizan a mayúsculas y `total` refleja los filtros |
| GET | `/products/:id` | admin, manager | Detalle de un producto |
| POST | `/products` | admin | Crea un producto `{ upcCode, upcDescription?, categoryCode, subCategoryCode }` |
| PUT | `/products/:id` | admin | Reemplaza un producto (mismos campos) |
| DELETE | `/products/:id` | admin | Elimina un producto (204) |
| GET | `/categories` | admin, manager | Categorías |
| GET | `/categories/:categoryCode/subcategories` | admin, manager | Subcategorías de una categoría |
| GET | `/health` | público | `{ status, database }`; 503 si la base no responde |

Códigos: 400 datos inválidos (indica el campo), 401 sin token o token inválido, 403 rol sin permiso,
404 no existe, 409 UPC duplicado, 500 error inesperado (mensaje genérico; el detalle va al log con
el mismo `requestId`).

Soporte puede restablecer una contraseña (la pide dos veces sin mostrarla):

```bash
docker compose --env-file .env -f services/docker-compose.yml exec api npm run user:reset-password -- manager@prueba.local
```

## Pruebas

```bash
npm install
npm test                         # unitarias de la API (148) y de la web (54)
npm run test:e2e -w apps/api     # contrato HTTP de la API (21)
npm run lint
```

Cubren los campos obligatorios, el UPC único y válido, la subcategoría que pertenece a la
categoría, el login con el mismo 401 para usuario o contraseña incorrectos, los permisos por rol,
cada regla de la carga y la verificación de `Origin` y de la cookie en el BFF.

## Supuestos y decisiones

Las historias del PDF las escribió un Product Owner no técnico. Se cumplió su intención de negocio,
y los requisitos inseguros se sustituyeron:

| Requisito del PDF | Riesgo | Qué se hizo |
|---|---|---|
| Login con `GET` y credenciales en la URL | Credenciales en logs e historial | `POST /auth/login` con las credenciales en el cuerpo |
| El 401 dice si falla el usuario o la contraseña | Permite descubrir usuarios | Un único mensaje 401, con el mismo tiempo de respuesta |
| El token no expira | Un token robado sirve para siempre | Expira en 1 hora |
| El Front envía el secreto JWT (`X-Jwt-Secret`) | Cualquiera puede firmar tokens de admin | El secreto vive solo en la API; HS256 fijo |
| Token en `localStorage` | Robo por XSS | Cookie `httpOnly` y `SameSite=Strict` gestionada por rutas `/bff` de Next.js; el navegador nunca ve el token |
| Token en el cuerpo de crear, editar y eliminar | Autenticación mezclada con datos | Siempre `Authorization: Bearer` |
| Eliminar con `GET /products/:id/delete` | Se borra con un enlace o una precarga | `DELETE /products/:id` con confirmación en pantalla |
| Contraseña legible desde la base | Filtración de credenciales | Hash argon2 y comando de soporte para restablecerla |
| El Front envía la auditoría | Auditoría falsificable | La API asigna fechas UTC y usuario según el token |
| El Front descarga todo el catálogo para ver si el UPC existe | Validación no fiable | La API responde 409 |
| UPC como campo numérico | Pierde los ceros a la izquierda (`010433218194`) | Texto de 12 dígitos con `CHECK` y `UNIQUE` |
| El error 500 incluye el detalle técnico | Expone la estructura interna | Mensaje genérico y `requestId`; el detalle va al log |
| La API acepta cualquier origen (CORS) | Peticiones autenticadas desde sitios ajenos | Sin CORS: nginx es el único origen del navegador, y el BFF verifica `Origin` en las escrituras |
| Carga por endpoint sin token | Cualquiera puede reescribir el catálogo | Carga solo por comando |
| Cargar todas las filas "tal como vienen" | Rompe la unicidad y el formato del UPC | Las 120 filas se guardan crudas con estado y motivo; solo las válidas pasan al catálogo |

Otras decisiones:

- **NestJS 11 en lugar de 12.** NestJS 12 se publica solo como ESM, y Jest solo lo carga desde Node
  24.9; el PDF fija Node 20 o 22. Por la misma razón la web decodifica el JWT sin la librería jose.
- **La carga es una siembra.** Cada fila se procesa una sola vez y se identifica por una huella de su
  contenido crudo, no por el Id del CSV (el 50 se repite) ni por el número de línea. Repetir la
  carga respeta las ediciones y eliminaciones del admin; si el archivo recibe filas nuevas, solo
  esas se procesan. `./scripts/stack.sh reset` vuelve al estado original.
- **El dígito verificador UPC no se exige**: en la carga solo genera aviso, y la API lo acepta.
- **El listado está paginado** (20 por página, máximo 100) y la edición usa solo `PUT`.
- **nginx como único origen en `http://localhost:8088`.** El puerto 80 lo ocupa el Apache del
  sistema en macOS, así que el valor por defecto de `NGINX_PORT` es 8088; con el 80 libre basta
  poner `NGINX_PORT=80` y `PUBLIC_ORIGIN=http://localhost` en `.env`. nginx oculta su versión y
  agrega `X-Content-Type-Options`, `X-Frame-Options` y `Referrer-Policy`. La web no publica su
  puerto: solo se llega a ella por nginx.

## Estructura del repositorio

```text
apps/api/        API NestJS: auth, users, categories, products, load (carga del CSV) y health
apps/web/        Front Next.js: páginas, componentes, lib/ y rutas /bff
services/        docker-compose.yml (PostgreSQL, API, web y nginx) y nginx/nginx.conf
scripts/         stack.sh
data/            productos.csv
specs/           especificación, plan, contratos y tareas (Spec Kit)
ia/              uso de inteligencia artificial: prompts, planes y decisiones
```

El uso de IA está documentado en [ia/README.md](ia/README.md).
