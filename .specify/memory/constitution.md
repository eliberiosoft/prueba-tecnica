# Constitución del Catálogo de Productos UPC

Fuente de requisitos: `PruebaTecnica_Productos_UPC.pdf`. Las historias de usuario las escribió un
Product Owner no técnico: se cumple su intención de negocio y cada requisito inseguro se sustituye
por una alternativa segura documentada en el `README.md` (ver "Sustitución de requisitos
inseguros").

## Core Principles

### I. Secreto JWT exclusivo de la API

- `JWT_SECRET` MUST existir solo en la configuración de la API; ningún otro proceso, variable
  `NEXT_PUBLIC_*` ni respuesta lo conoce.
- El algoritmo MUST ser HS256 fijo: la verificación rechaza cualquier otro `alg`, incluido `none`.
- Los tokens MUST expirar a la hora (`1h`).
- El header `X-Jwt-Secret` MUST NOT existir: la API nunca acepta un secreto que venga del cliente.

Razón: quien conoce el secreto puede emitir tokens de cualquier rol; un token sin expiración no se
puede revocar.

### II. Login por POST con error único

- El login MUST ser `POST /auth/login` con `username` y `password` en el body JSON.
- Las credenciales MUST NOT viajar en la URL (quedan en logs, historial y proxies).
- Usuario inexistente y contraseña incorrecta MUST devolver el mismo 401 con el mismo mensaje.
- La respuesta exitosa conserva el contrato `{ accessToken }`.

Razón: distinguir los dos casos permite enumerar usuarios.

### III. Contraseñas con argon2 y restablecimiento por comando

- Las contraseñas MUST guardarse solo como hash argon2; nunca en texto plano ni con cifrado
  reversible.
- Soporte MUST disponer de un comando documentado que restablezca la contraseña de un usuario.
- La carga inicial crea `admin@prueba.local` y `manager@prueba.local` con las contraseñas del PDF,
  ya hasheadas.

Razón: el PDF pide poder leer la contraseña desde la base; la necesidad real de soporte es
devolver el acceso, y eso se cubre restableciendo.

### IV. Contrato HTTP estándar

- La API MUST recibir el token solo en `Authorization: Bearer <token>`, en todos los métodos.
- El token MUST NOT viajar en el body (campo `token`).
- El borrado MUST ser `DELETE /products/:id`; `GET /products/:id/delete` MUST NOT existir.
- `GET` MUST NOT modificar datos.

Razón: un `GET` que borra se dispara con enlaces, precargas o rastreadores; el token en el body
mezcla autenticación con datos de negocio.

### V. Sesión en cookie gestionada por el BFF

- La sesión MUST vivir en una cookie `httpOnly`, `SameSite=Strict` y `Secure` en producción.
- Las rutas `/bff` de Next.js MUST gestionar la cookie y reenviar cada petición a la API con
  `Authorization: Bearer`.
- El navegador MUST NOT recibir, leer ni guardar el token; no se usa `localStorage` ni
  `sessionStorage` para la sesión.
- Toda escritura (`POST`, `PUT`, `PATCH`, `DELETE`) en `/bff` MUST verificar que el header `Origin`
  coincida con el origen de la aplicación; si no coincide, responde 403.
- Cerrar sesión MUST borrar la cookie y volver a la pantalla de login.

Razón: sustituye el `localStorage` de HU-03 criterio 4; un token legible desde JavaScript queda
expuesto a cualquier XSS.

### VI. Auditoría definida por la API

- `DateAdded`, `UpdatedDate`, `AddedBy` y `ModifiedBy` MUST calcularse en la API: las fechas con el
  reloj del servidor en UTC y el usuario a partir del token.
- La API MUST ignorar o rechazar esos campos si llegan en el request.
- La carga inicial conserva los valores de auditoría del CSV.

Razón: si el cliente envía la auditoría, cualquiera puede falsificarla (HU-02 criterio 7).

### VII. Integridad del UPC

- `upcCode` MUST guardarse como texto de exactamente 12 dígitos, con `CHECK` (`^[0-9]{12}$`) y
  `UNIQUE` en la base de datos, además de la validación en la API.
- Un UPC duplicado MUST devolver 409 con un mensaje claro.
- La unicidad la decide la API; el Front MUST NOT descargar el catálogo completo para comprobarla.
- La carga inicial MUST NOT relajar estas restricciones. Ninguna fila del CSV se pierde en
  silencio: la especificación define cómo quedan registradas y reportadas las que no cumplen.

Razón: un UPC numérico pierde los ceros a la izquierda; la regla de unicidad solo es fiable en la
base de datos.

### VIII. Errores sin filtrar detalles

- Un error 500 MUST responder con un mensaje genérico y un `requestId`.
- El detalle técnico (stack, SQL, mensaje interno) MUST quedar solo en el log del servidor,
  asociado al mismo `requestId`.
- Los errores esperados (400, 401, 403, 404, 409) MUST usar excepciones de Nest con mensajes claros,
  traducidos por un filtro global.

Razón: sustituye HU-02 criterio 10; soporte localiza el error por `requestId` sin exponer internals.

### IX. Un solo origen y carga por comando

- El navegador MUST acceder a todo (Front y `/bff`) por un único origen servido por nginx.
- La API MUST NOT habilitar CORS abierto (`*` ni reflejar cualquier origen).
- La carga inicial MUST ejecutarse con un comando documentado; MUST NOT existir un endpoint de carga.

Razón: con un solo origen no hace falta CORS; un endpoint de carga sin token permite a cualquiera
reescribir el catálogo.

### X. Configuración y secretos

- Se versiona `.env.example`, sin secretos reales; `.env` MUST NOT subirse nunca.
- Un script MUST crear `.env` a partir de `.env.example`, con un `JWT_SECRET` aleatorio.
- La configuración MUST validarse al arrancar; si falta o es inválida, el proceso no inicia.

### XI. Fechas UTC sin milisegundos

- Toda fecha que la API recibe o devuelve MUST tener el formato `YYYY-MM-DDTHH:mm:ssZ` en UTC, sin
  milisegundos.
- La base de datos MUST guardar las fechas en UTC.

### XII. Permisos en la API y pruebas de cada regla

- Los permisos por rol MUST aplicarse en la API: `admin` consulta, crea, edita y elimina; `manager`
  solo consulta. Un `manager` que escribe recibe 403.
- El Front solo oculta las opciones que el rol no puede usar; nunca es la barrera de seguridad.
- Cada regla de negocio MUST tener al menos una prueba: campos obligatorios, UPC único y válido,
  SubCategoría que pertenece a la Categoría, carga idempotente, login, 401 y permisos por rol.

### XIII. Monorepo y arranque con un comando

- El proyecto MUST ser un monorepo con npm workspaces: `apps/api` (NestJS) y `apps/web` (Next.js).
- Todo el stack (PostgreSQL, API, Web y nginx) MUST levantarse con un solo comando documentado.
- Stack obligatorio y no negociable: NestJS, Next.js y PostgreSQL del `docker-compose.yml`.

### XIV. Código limpio según CLAUDE.md

- El código MUST cumplir las reglas de `CLAUDE.md`: módulos de dominio (controller, service,
  repositorio, DTOs con mappers, nunca entidades en las respuestas), TypeScript `strict` sin `any`,
  responsabilidad única, sin números ni textos mágicos, sin código comentado ni TODO.
- Solo se construye lo que pide el PDF; las sustituciones de esta constitución son la única
  excepción.

## Sustitución de requisitos inseguros

Cada sustitución MUST documentarse en el `README.md` con el requisito original, el riesgo y la
alternativa.

| Requisito del PDF | Riesgo | Sustitución |
|---|---|---|
| `GET /auth/login` con credenciales en la URL | Credenciales en logs e historial | `POST /auth/login` con body (II) |
| 401 que distingue usuario y contraseña | Enumeración de usuarios | Mensaje 401 único (II) |
| Token sin expiración | Token robado válido para siempre | Expira en 1h (I) |
| `X-Jwt-Secret` y `NEXT_PUBLIC_JWT_SECRET` | Cualquiera firma tokens de admin | Secreto solo en la API (I) |
| Token en `localStorage` | Robo por XSS | Cookie `httpOnly` y BFF (V) |
| Token en el body de las escrituras | Autenticación mezclada con datos | `Authorization: Bearer` (IV) |
| `GET /products/:id/delete` | Borrado por enlace o precarga | `DELETE /products/:id` (IV) |
| Contraseña legible desde la base | Filtración de credenciales | argon2 y comando de restablecimiento (III) |
| Auditoría enviada por el Front | Auditoría falsificable | La define la API (VI) |
| Front descarga todo el catálogo para validar el UPC | Exposición y validación no fiable | 409 desde la API (VII) |
| UPC como campo numérico | Pérdida de ceros a la izquierda | Texto de 12 dígitos con `CHECK` (VII) |
| Error 500 con el detalle técnico | Filtración de internals | Mensaje genérico y `requestId` (VIII) |
| CORS para cualquier origen | Peticiones desde sitios ajenos | Un solo origen por nginx (IX) |
| Endpoint `/load` sin token | Reescritura del catálogo por cualquiera | Carga por comando (IX) |

## Flujo de trabajo y puertas de calidad

- Todo en español: mensajes, comentarios y documentación.
- Antes de cada commit: compila y pasan ESLint, Prettier y las pruebas. La prueba va en el mismo
  commit que su código.
- Un commit por documento de planificación y por tarea de `tasks.md`, con el formato
  `tipo(alcance): qué hace (HU-XX)`. No se mezclan `apps/api`, `apps/web` y `services/` en un
  commit. Sin squash ni amend.
- Al cerrar cada fase de API: `/simplify`. Al cerrar el Front: `/impeccable polish apps/web` en modo
  Operate. Antes de entregar: `/code-review` y `/security-review`.
- Push al terminar cada fase; luego se espera la revisión del usuario.
- Cada prompt del usuario se guarda literal en `ia/prompts/`; spec, plan y tareas se copian a
  `ia/planes/` cuando cambian.

## Governance

- Esta constitución prevalece sobre las historias del PDF cuando estas contradicen un principio de
  seguridad, y sobre cualquier otra práctica del proyecto. `CLAUDE.md` es la guía operativa diaria.
- Toda especificación, plan y lista de tareas MUST verificar que cumple estos principios; una
  desviación se justifica por escrito en el plan.
- Enmiendas: solo con aprobación del usuario, registrando el cambio y su motivo en este documento y,
  si afecta a una sustitución, en el `README.md`.
- Versionado semántico: MAJOR si se elimina o redefine un principio; MINOR si se agrega un principio o
  sección o se amplía de forma material; PATCH para aclaraciones y redacción.
- Revisión de cumplimiento: al cerrar cada fase y antes de la entrega, con `/code-review` y
  `/security-review`.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
