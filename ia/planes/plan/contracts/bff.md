# Contrato del BFF (Route Handlers de Next.js)

El navegador solo habla con el origen de nginx (`PUBLIC_ORIGIN`, por defecto `http://localhost`).
Nunca recibe el token.

## Cookie de sesión

| Atributo | Valor |
|---|---|
| Nombre | `session` |
| Contenido | `accessToken` de la API |
| `HttpOnly` | sí |
| `SameSite` | `Strict` |
| `Secure` | sí cuando `PUBLIC_ORIGIN` usa `https` |
| `Path` | `/` |
| `Max-Age` | segundos hasta la expiración del token (3600) |

## Verificación de Origin

Toda petición `POST`, `PUT`, `PATCH` o `DELETE` a `/bff/**` exige el header `Origin` igual a
`PUBLIC_ORIGIN`. Si falta o difiere: 403 `{ "message": "Origen no permitido" }`.

## Rutas

### `POST /bff/auth/login`

Cuerpo `{ username, password }` → `POST {API_INTERNAL_URL}/auth/login`.

- 200: fija la cookie y responde `{ "username": "…", "role": "admin" }`.
- 401: reenvía el mensaje único de la API; no fija cookie.

### `POST /bff/auth/logout`

Borra la cookie (`Max-Age=0`). 204.

### `/bff/{products|categories}/**` (GET, POST, PUT, DELETE)

Reenvía método, ruta, query y cuerpo a `{API_INTERNAL_URL}/…` con
`Authorization: Bearer <cookie session>` y `X-Request-Id`.

- Sin cookie: 401 sin llamar a la API.
- La API responde 401: el BFF borra la cookie y responde 401.
- Otras respuestas (200, 201, 204, 400, 403, 404, 409, 500): se devuelven tal cual.
- Cualquier otra ruta bajo `/bff`: 404.

## Proxy de navegación (`src/proxy.ts`)

- Sin cookie `session` y la ruta no es `/login`, `/bff/auth/login` ni un recurso estático: redirige a
  `/login`.
- Con cookie en `/login`: redirige a `/products`.
- Solo comprueba que la cookie exista; la validez la decide la API en cada petición.

## Páginas

| Ruta | Rol | Contenido |
|---|---|---|
| `/login` | — | Formulario de login; aviso si `?expirada=1` |
| `/products` | admin, manager | Tabla paginada; botones crear, editar, eliminar solo para admin |
| `/products/new` | admin | Formulario de alta |
| `/products/[id]` | admin, manager | Detalle completo |
| `/products/[id]/edit` | admin | Formulario de edición |

Un manager que abre `/products/new` o `/products/[id]/edit` es redirigido a `/products`; si llamara
a la API, recibiría 403 igualmente.
