# Contrato de la API REST

Base: `http://localhost:3000` (directo) o `http://localhost/api` (por nginx, sin el prefijo hacia la
API). JSON en UTF-8. Fechas `YYYY-MM-DDTHH:mm:ssZ` en UTC, sin milisegundos.

## Autenticación

- Todas las rutas exigen `Authorization: Bearer <accessToken>` salvo las marcadas como públicas.
- Token HS256, payload `{ sub, username, role }`, vigencia 1 h.
- No existe el header `X-Jwt-Secret` ni el campo `token` en el cuerpo.

## Formato de error

```json
{ "statusCode": 400, "message": "Datos inválidos", "errors": [{ "field": "upcCode", "message": "El código UPC es obligatorio" }], "requestId": "3f0c…" }
```

- `errors` solo aparece en 400 de validación.
- La respuesta lleva también el header `X-Request-Id`.
- 500: `{ "statusCode": 500, "message": "Ocurrió un error inesperado", "requestId": "…" }`; el
  detalle queda solo en el log.

| Código | Cuándo |
|---|---|
| 400 | Validación, categoría o subcategoría inexistente, subcategoría de otra categoría, `:id` no entero |
| 401 | Sin token, token inválido, con otro algoritmo o expirado; login fallido |
| 403 | Rol sin permiso |
| 404 | Producto o categoría inexistente |
| 409 | UPC duplicado |
| 503 | `/health` con la base caída |

## Endpoints

### `POST /auth/login` (pública)

Cuerpo: `{ "username": "admin@prueba.local", "password": "Admin123!" }`

- 200: `{ "accessToken": "eyJ…" }`
- 401: `{ "statusCode": 401, "message": "Usuario o contraseña incorrectos", "requestId": "…" }`,
  igual si el usuario no existe o si la contraseña es incorrecta.

### `GET /products` (admin, manager)

Query (todos opcionales):

| Parámetro | Reglas |
|---|---|
| `search` | Se recortan los espacios; máximo 100 caracteres; busca sin distinguir mayúsculas en la descripción o el UPC. `%`, `_` y `\` se buscan literalmente. Vacío equivale a sin filtro |
| `categoryCode` | Se recorta y pasa a mayúsculas; igualdad con la categoría del producto |
| `subCategoryCode` | Se recorta y pasa a mayúsculas; igualdad con la subcategoría del producto |
| `page` | Entero ≥ 1, por defecto 1 |
| `pageSize` | Entero 1–100, por defecto 20 |

Los filtros se aplican antes de paginar y `total` refleja los filtros. Un `search` de más de 100
caracteres responde 400 con `errors: [{ "field": "search", ... }]`.

200:

```json
{ "items": [ProductResponse], "page": 1, "pageSize": 20, "total": 109 }
```

Orden: `updatedDate` descendente, luego `id` descendente.

### `GET /products/:id` (admin, manager)

200: `ProductResponse`. 404: "El producto no existe".

### `POST /products` (admin)

Cuerpo `ProductInput`. 201: `ProductResponse`. La API asigna `dateAdded` y `updatedDate` con la hora
actual y `addedBy` y `modifiedBy` con el `username` del token.

### `PUT /products/:id` (admin)

Cuerpo `ProductInput` (reemplazo completo). 200: `ProductResponse`. La API actualiza `updatedDate`
y `modifiedBy`.

### `DELETE /products/:id` (admin)

204 sin cuerpo. 404 si no existe.

### `GET /categories` (admin, manager)

200: `[{ "code": "BEB", "name": "BEB" }]`, ordenadas por código.

### `GET /categories/:categoryCode/subcategories` (admin, manager)

200: `[{ "code": "BEB-ENE", "categoryCode": "BEB" }]`, ordenadas por código. 404 si la categoría no
existe.

### `GET /health` (pública)

- 200: `{ "status": "ok", "database": "ok" }`
- 503: `{ "status": "error", "database": "down" }` (sin detalles técnicos)

## Esquemas

### ProductInput

| Campo | Tipo | Reglas |
|---|---|---|
| `upcCode` | string | Obligatorio; exactamente 12 dígitos; único |
| `upcDescription` | string | Opcional; hasta 255 caracteres; se recortan espacios |
| `categoryCode` | string | Obligatorio; debe existir |
| `subCategoryCode` | string | Obligatorio; debe existir y pertenecer a `categoryCode` |

Cualquier otro campo (`dateAdded`, `addedBy`, `updatedDate`, `modifiedBy`, `token`, …) se descarta
sin error.

### ProductResponse

| Campo | Tipo |
|---|---|
| `id` | number |
| `upcCode` | string |
| `upcDescription` | string \| null |
| `categoryCode` | string |
| `subCategoryCode` | string |
| `sourceId` | number \| null |
| `dateAdded` | string (fecha UTC) |
| `updatedDate` | string (fecha UTC) |
| `addedBy` | string |
| `modifiedBy` | string |

## Lo que no existe

- `GET /auth/login` con credenciales en la URL.
- `GET /products/:id/delete`.
- `POST /load` o cualquier endpoint de carga.
- `PATCH /products/:id`.
- CORS: la API no envía cabeceras `Access-Control-Allow-*`.
