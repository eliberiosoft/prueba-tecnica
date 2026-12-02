# Feature Specification: Catálogo de Productos UPC

**Feature Branch**: `main`

**Created**: 2026-12-01

**Status**: Clarified

**Input**: User description: "Una sola especificación para HU-01 a HU-04 y HU-E1 a HU-E3 del PDF,
con sus criterios de aceptación. Donde el PDF contradiga la constitución, indica qué pide, qué haremos
y por qué. Carga de data/productos.csv: las 120 filas se conservan crudas en import_rows con estado y
motivo. […] Esperado: 5 categorías, 17 subcategorías, 109 productos, 11 rechazadas. Repetir la carga
inserta solo lo que falta: no duplica ni pisa ediciones de usuarios. Requisito operativo: con Docker
encendido, un comando levanta base, API, Front y nginx, aplica migraciones, ejecuta la carga e
imprime URL y credenciales." (texto completo en `ia/prompts/03-especificacion.md`)

Fuente: `PruebaTecnica_Productos_UPC.pdf` (v1.0). Principios: `.specify/memory/constitution.md`
(v1.0.0). Las referencias "Const. N" apuntan a los principios de la constitución.

## Clarifications

### Session 2026-12-01

- Q: Si un admin elimina un producto cargado y se repite la carga, ¿se vuelve a crear? → A: No. La
  carga es una siembra: cada fila se procesa una sola vez, identificada por una huella del contenido
  crudo (no por el sourceId ni por el número de línea), y se respetan las ediciones y eliminaciones
  del admin. Si el archivo recibe filas nuevas, solo esas se procesan. Para volver al estado original
  existe `./scripts/stack.sh reset`.

## Diferencias con el PDF

El PDF lo escribió un Product Owner no técnico. Se cumple su intención de negocio; donde un
requisito contradice la constitución, se sustituye. Cada fila de esta tabla se documenta también en
el `README.md`.

| Ref. del PDF | El PDF pide | Qué haremos | Por qué |
|---|---|---|---|
| §7, HU-03 c1, §9 | Login con `GET` y credenciales en la URL | Login con `POST` y credenciales en el cuerpo | La URL queda en logs, historial y proxies (Const. II) |
| §7, HU-03 c1, c4, nota, §9 | El Front envía el secreto JWT en `X-Jwt-Secret`; la API firma con él | El secreto vive solo en la API; no existe `X-Jwt-Secret` | Quien conoce el secreto emite tokens de admin (Const. I) |
| HU-03 c2 | El 401 dice si el usuario no existe o si la contraseña es incorrecta | Un único mensaje 401 para ambos casos | Distinguirlos permite descubrir usuarios (Const. II) |
| §7, HU-03 DoD | El token no expira | El token y la sesión expiran a la hora | Un token robado sería válido para siempre (Const. I) |
| §7, HU-03 c4 | Token en el `localStorage` del Front | Sesión en cookie `httpOnly` gestionada por el servidor del Front; el navegador nunca ve el token | Un token legible desde JavaScript queda expuesto a XSS (Const. V) |
| §7, HU-02 c9, §9 | En crear, editar y eliminar el token va en el cuerpo (campo `token`) | El token va siempre en `Authorization: Bearer` | Separa autenticación de datos de negocio (Const. IV) |
| §9 | Eliminar con `GET /products/:id/delete` desde un enlace | Eliminar con `DELETE /products/:id`, previa confirmación en pantalla | Un `GET` que borra se dispara con enlaces y precargas (Const. IV) |
| §7 | Soporte debe poder leer la contraseña desde la base | Contraseñas con hash argon2 y un comando de soporte para restablecerlas | Una contraseña legible se filtra; soporte necesita devolver el acceso, no leerla (Const. III) |
| HU-02 c7 | El Front envía DateAdded, AddedBy, UpdatedDate y ModifiedBy | La API los calcula con su reloj UTC y el usuario del token | La auditoría enviada por el cliente se puede falsificar (Const. VI) |
| HU-02 c5 | El Front descarga todo el catálogo para ver si el UPC existe | La API responde 409 y el Front muestra el mensaje | La comprobación en el cliente no es fiable y expone el catálogo (Const. VII) |
| HU-01 nota | Guardar el UPC como número | Texto de exactamente 12 dígitos, único y validado en la base | Un número pierde los ceros a la izquierda: `010433218194` (Id 102) se volvería `10433218194` (Const. VII) |
| HU-02 c10 | El error 500 incluye el mensaje técnico completo | Mensaje genérico y un `requestId`; el detalle va al log con ese `requestId` | El detalle técnico revela la estructura interna (Const. VIII) |
| HU-03 nota | La API acepta peticiones de cualquier origen | Un solo origen para el navegador a través de nginx; sin CORS abierto | Evita peticiones autenticadas desde sitios ajenos (Const. IX) |
| HU-01 nota, §9 | Carga opcional por endpoint `POST /load` sin token | Carga solo por comando; no existe endpoint | Un endpoint sin token permite a cualquiera reescribir el catálogo (Const. IX) |
| HU-01 c3 | Cargar todas las filas "tal como vienen" | Las 120 filas se conservan crudas con estado y motivo; solo las válidas pasan al catálogo | Se cumple "no perder ningún registro" sin romper la unicidad ni el formato del UPC (Const. VII) |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Estructura del catálogo y carga inicial (HU-01, Priority: P1)

Como dueño del catálogo, quiero que los productos estén organizados en Categorías y SubCategorías y
que se carguen desde `data/productos.csv`, para arrancar con la información actual, ordenada y sin
capturarla a mano.

**Why this priority**: Sin catálogo cargado no hay nada que consultar ni gestionar.

**Independent Test**: Con la base vacía, ejecutar el comando de carga y comprobar el resumen, las
filas de origen y los conteos; ejecutarlo de nuevo y comprobar que nada cambia.

**Acceptance Scenarios**:

1. **Given** el catálogo cargado, **When** consulto una Categoría, **Then** veo todas sus
   SubCategorías; y desde una SubCategoría veo todos sus productos y la Categoría a la que pertenece.
2. **Given** un producto, **When** reviso su clasificación, **Then** pertenece a una sola
   SubCategoría.
3. **Given** `data/productos.csv`, **When** ejecuto la carga, **Then** las 120 filas quedan
   guardadas crudas (texto original, número de línea e Id del archivo) con su estado y motivo, y
   ninguna se pierde.
4. **Given** la carga finalizada, **When** reviso el resultado, **Then** veo un resumen con 5
   categorías, 17 subcategorías, 109 productos y 11 filas rechazadas, además de las filas
   normalizadas, las cargadas con aviso y el detalle de cada rechazo (línea, Id y motivo).
5. **Given** la carga ya ejecutada, **When** la ejecuto otra vez, **Then** no se duplica ninguna
   categoría, subcategoría, producto ni fila de origen, ningún producto editado vuelve a sus valores
   del archivo y ningún producto eliminado se vuelve a crear.
6. **Given** la carga terminada, **When** reviso los usuarios, **Then** existen
   `admin@prueba.local` (admin) y `manager@prueba.local` (manager) listos para iniciar sesión.
7. **Given** las filas de origen, **When** reviso su estado, **Then** cada fila tiene exactamente uno
   de estos estados según las reglas FR-006 a FR-010: cargada, normalizada, cargada con aviso o
   rechazada.

---

### User Story 2 - Autenticación (HU-03, Priority: P1)

Como dueño del catálogo, quiero que solo usuarios autenticados accedan al sistema, para proteger la
información.

**Why this priority**: Todo el catálogo exige sesión; sin autenticación no se puede probar el CRUD
ni los roles.

**Independent Test**: Iniciar sesión con cada usuario, con credenciales erróneas, sin sesión y con
sesión expirada; cerrar sesión.

**Acceptance Scenarios**:

1. **Given** credenciales válidas, **When** inicio sesión, **Then** se crea mi sesión, accedo al
   catálogo y mi rol queda asociado a la sesión.
2. **Given** credenciales inválidas (usuario inexistente o contraseña incorrecta), **When** intento
   iniciar sesión, **Then** recibo un 401 con el mismo mensaje en ambos casos.
3. **Given** una petición a productos o categorías sin token o con un token inválido o expirado,
   **When** llega a la API, **Then** recibo un 401.
4. **Given** la pantalla de login, **When** ingreso con un usuario válido, **Then** la sesión se
   mantiene entre recargas sin que el token sea accesible desde el navegador.
5. **Given** un usuario con rol manager, **When** intenta crear, editar o eliminar un producto,
   **Then** recibe un 403.
6. **Given** una sesión iniciada, **When** cierro sesión, **Then** la sesión se descarta y vuelvo a
   la pantalla de login.
7. **Given** una sesión que superó la hora de vigencia, **When** hago cualquier acción, **Then**
   vuelvo a la pantalla de login con un aviso de sesión expirada.
8. **Given** un usuario que olvidó su contraseña, **When** soporte ejecuta el comando de
   restablecimiento con el usuario y una nueva contraseña, **Then** el usuario inicia sesión con la
   nueva y la anterior deja de funcionar.

---

### User Story 3 - Gestión de productos (HU-02, Priority: P1)

Como administrador del catálogo, quiero consultar, registrar, editar y eliminar productos desde una
pantalla, para mantener el catálogo actualizado y confiable.

**Why this priority**: Es la operación diaria del catálogo.

**Independent Test**: Con la sesión de admin, listar, ver el detalle, crear, editar y eliminar un
producto, y provocar cada error (400, 404, 409, 500).

**Acceptance Scenarios**:

1. **Given** que inicié sesión, **When** abro la pantalla de productos, **Then** veo una tabla con
   todos los productos y sus columnas UpcDescription, UpcCode, Categoría, SubCategoría, fecha de alta
   y fecha de modificación.
2. **Given** un producto existente, **When** consulto su detalle, **Then** veo toda su información:
   descripción, UPC, categoría, subcategoría, Id de origen si vino del archivo, y los cuatro campos
   de auditoría.
3. **Given** un Id que no existe, **When** consulto, edito o elimino ese producto, **Then** recibo un
   404 con un mensaje claro de que no existe.
4. **Given** el formulario de producto, **When** intento guardar sin upcCode, categoryCode o
   subCategoryCode, **Then** no se guarda y se me indica qué campo es obligatorio, tanto en el Front
   como en la API (400).
5. **Given** un upcCode que ya existe, **When** intento registrarlo o asignarlo a otro producto,
   **Then** no se guarda y se me informa que el código ya existe (409).
6. **Given** el formulario, **When** selecciono Categoría y SubCategoría, **Then** las elijo de
   listas con los valores existentes, y la API rechaza con 400 una SubCategoría que no pertenece a la
   Categoría elegida.
7. **Given** un producto nuevo o editado, **When** lo guardo, **Then** la API registra la fecha UTC
   y el usuario de la sesión (alta y modificación al crear; solo modificación al editar), y veo una
   confirmación con el listado actualizado.
8. **Given** un producto en el listado, **When** lo elimino, **Then** se me pide confirmación y, al
   confirmar, desaparece del listado.
9. **Given** un producto que creo, edito o elimino, **When** el Front envía la petición, **Then** la
   API recibe el token en `Authorization: Bearer` y nunca en el cuerpo.
10. **Given** un error inesperado en la API, **When** ocurre, **Then** la respuesta trae un mensaje
    genérico y un `requestId`, y el detalle técnico queda solo en el log con ese mismo `requestId`.

---

### User Story 4 - Consulta de productos con rol manager (HU-04, Priority: P1)

Como manager, quiero ver los productos del catálogo, para revisarlos sin riesgo de modificarlos por
error.

**Why this priority**: Es obligatoria y valida que los permisos se apliquen en la API.

**Independent Test**: Con la sesión de manager, listar y ver el detalle; comprobar que no hay
opciones de escritura y que la API responde 403 a escrituras directas.

**Acceptance Scenarios**:

1. **Given** que inicié sesión como manager, **When** abro la pantalla de productos, **Then** veo el
   listado con las mismas columnas que el admin.
2. **Given** un producto existente, **When** consulto su detalle, **Then** veo toda su información.
3. **Given** la pantalla de productos como manager, **When** reviso las opciones, **Then** no veo
   crear, editar ni eliminar.
4. **Given** un usuario manager, **When** intenta crear, editar o eliminar directamente en la API,
   **Then** recibe un 403.

---

### User Story 5 - Arranque con un comando (requisito operativo, Priority: P1)

Como evaluador, quiero levantar todo el sistema con un comando, para revisarlo sin pasos manuales.

**Why this priority**: Sin arranque reproducible el evaluador no puede revisar nada.

**Independent Test**: En un clon limpio con Docker encendido, ejecutar el comando y abrir la URL
impresa con las credenciales impresas.

**Acceptance Scenarios**:

1. **Given** un clon limpio y Docker encendido, **When** ejecuto el comando de arranque, **Then** se
   crea `.env` desde `.env.example` con un secreto JWT aleatorio si no existía, se levantan la base,
   la API, el Front y nginx, se aplican las migraciones, se ejecuta la carga y se imprimen la URL de
   acceso y las credenciales de admin y manager.
2. **Given** el sistema ya levantado y cargado, **When** ejecuto el comando de nuevo, **Then**
   termina sin errores, conserva el `.env` existente y la carga no duplica nada.
3. **Given** Docker apagado, **When** ejecuto el comando, **Then** termina con un mensaje que indica
   que Docker no está disponible.
4. **Given** productos editados o eliminados por usuarios, **When** ejecuto
   `./scripts/stack.sh reset`, **Then** los datos se borran, se aplican las migraciones y la carga, y
   el catálogo vuelve a 5 categorías, 17 subcategorías, 109 productos y 11 filas rechazadas.

---

### User Story 6 - Pruebas automatizadas (HU-E1, Priority: P2)

Como dueño del producto, quiero pruebas unitarias de las reglas de negocio de productos y de la
autenticación, para reducir errores en cambios futuros.

**Why this priority**: Extra con más valor: protege las reglas obligatorias.

**Independent Test**: Ejecutar el comando documentado de pruebas y ver que todas pasan.

**Acceptance Scenarios**:

1. **Given** el repositorio, **When** ejecuto el comando documentado de pruebas, **Then** se ejecutan
   y pasan.
2. **Given** la suite, **When** reviso su alcance, **Then** cubre como mínimo campos obligatorios, UPC
   único y válido, SubCategoría que pertenece a la Categoría, login (incluido el mensaje 401 único),
   permisos por rol, y cada regla de clasificación de la carga (FR-006 a FR-010).

---

### User Story 7 - Monitoreo de salud (HU-E2, Priority: P3)

Como operador, quiero un endpoint que indique el estado de la API y de la base de datos, para
detectar fallas rápido.

**Why this priority**: Extra; además lo usa el arranque para saber cuándo la API está lista.

**Independent Test**: Consultar `/health` con la base encendida y apagada.

**Acceptance Scenarios**:

1. **Given** la API y la base funcionando, **When** consulto `/health`, **Then** recibo un estado
   correcto para la API y la base.
2. **Given** la base caída, **When** consulto `/health`, **Then** recibo un estado de servicio no
   disponible que indica que la base falla, sin detalles técnicos.
3. **Given** el `docker-compose.yml`, **When** reviso el servicio de la API, **Then** usa `/health`
   como healthcheck.

---

### User Story 8 - Selección dependiente Categoría → SubCategoría (HU-E3, Priority: P3)

Como administrador, quiero que al elegir una Categoría solo se muestren sus SubCategorías, para
evitar errores de clasificación.

**Why this priority**: Extra que mejora la usabilidad del formulario.

**Independent Test**: En el formulario, cambiar de Categoría y observar la lista de SubCategorías.

**Acceptance Scenarios**:

1. **Given** el formulario de producto, **When** cambio la Categoría, **Then** se recargan las
   SubCategorías de esa Categoría y se limpia la selección anterior.

---

### Edge Cases

- Una fila de origen con varios problemas a la vez queda rechazada y registra todos sus motivos.
- Un UPC repetido dentro del archivo: lo conserva la primera fila del archivo que lo usa; las demás
  se rechazan indicando la línea que ya lo usa (por ejemplo, Id 101 frente a Id 9).
- Una fila idéntica a otra anterior: se rechaza como copia exacta de esa línea (Id 2).
- Un mismo Id de origen en dos filas con productos distintos: ambas se cargan con aviso, porque el Id
  de origen no identifica al producto (Id 50).
- Un UPC de 11 dígitos no se completa con ceros: se rechaza (Id 103; además coincidiría con el Id 102).
- Una SubCategoría aparece antes que su Categoría en el archivo, o la Categoría solo aparece en
  minúsculas: la pertenencia se deduce del prefijo del código y no del orden ni de mayúsculas.
- Una fila nueva del archivo trae un UPC que ya existe en el catálogo (por ejemplo, creado por un
  admin): la fila se rechaza con el motivo "UPC ya existe en el catálogo".
- Un admin cambia el UPC de un producto cargado y luego se repite la carga: el producto no se vuelve a
  crear con el UPC original.
- Un admin elimina un producto cargado y luego se repite la carga: no se vuelve a crear; la carga es
  una siembra y cada fila se procesa una sola vez. Para volver al estado original se usa
  `./scripts/stack.sh reset`.
- El archivo recibe filas nuevas y se repite la carga: solo se procesan las filas cuya huella no está
  registrada; las ya procesadas (cargadas o rechazadas) no se reevalúan.
- Las dos copias idénticas del Id 2 tienen el mismo contenido: la huella incluye su número de
  aparición entre filas idénticas, de modo que ambas quedan registradas y la segunda se rechaza.
- Dos admins guardan el mismo UPC a la vez: uno se guarda y el otro recibe 409.
- La sesión expira mientras el admin llena el formulario: al guardar vuelve al login con el aviso de
  sesión expirada.
- Una escritura llega al servidor del Front desde otro origen: se rechaza con 403.
- Fechas enviadas con milisegundos o con zona horaria distinta de UTC: se rechazan con 400.

## Requirements *(mandatory)*

### Functional Requirements

**Carga inicial (HU-01)**

- **FR-001**: La carga MUST ejecutarse con un comando documentado; MUST NOT existir un endpoint de
  carga.
- **FR-002**: La carga MUST guardar cada fila del archivo como fila de origen: texto crudo, huella,
  número de línea, Id del archivo (sourceId), estado y motivos. La huella MUST calcularse a partir del
  contenido crudo de la fila y de su número de aparición entre filas idénticas; MUST NOT depender del
  sourceId ni del número de línea.
- **FR-003**: La carga MUST crear las Categorías y SubCategorías a partir de las filas que pasan al
  catálogo. La Categoría de una SubCategoría MUST deducirse del prefijo de su código (`LAC-LEC`
  pertenece a `LAC`), sin depender del orden de las filas.
- **FR-004**: El sourceId MUST guardarse en el producto como dato no único.
- **FR-005**: Las reglas de clasificación MUST ser generales (formato, contenido, comparación entre
  filas); MUST NOT referirse a Ids o líneas concretas.
- **FR-006**: **Normalizar** (estado normalizada, pasa al catálogo): quitar espacios alrededor de los
  campos (Id 107) y pasar los códigos de Categoría y SubCategoría a mayúsculas (Id 108).
- **FR-007**: **Cargar con aviso** (estado cargada con aviso, pasa al catálogo):
  - sourceId repetido en filas con productos distintos (Id 50, ambas filas);
  - dígito verificador UPC incorrecto (Id 106);
  - descripción vacía (Id 111);
  - fecha de modificación anterior a la de alta (Id 117).
- **FR-008**: **Rechazar** (estado rechazada, no pasa al catálogo):
  - copia exacta de una fila anterior (Id 2, segunda copia);
  - UPC ya usado por otra fila anterior del archivo (Id 101, UPC del Id 9);
  - UPC que no tiene exactamente 12 dígitos: menos dígitos (Id 103), notación científica (Id 104) o
    caracteres no numéricos (Id 105);
  - SubCategoría cuyo prefijo no corresponde a la Categoría (Id 112, `LAC-LEC` en `BEB`);
  - Categoría vacía (Id 113) o SubCategoría vacía (Id 114);
  - fecha inexistente (Id 115, 30 de febrero) o con formato distinto de `YYYY-MM-DDTHH:mm:ssZ`
    (Id 116);
  - número de columnas distinto del encabezado (Id 118).
- **FR-009**: Una fila que no cumple ninguna regla de FR-006 a FR-008 MUST quedar en estado cargada.
  Si una fila se normaliza y además tiene un aviso, su estado MUST ser cargada con aviso y registrar
  ambos motivos.
- **FR-010**: Con el archivo entregado, la carga MUST producir 5 categorías, 17 subcategorías, 109
  productos y 11 filas rechazadas.
- **FR-011**: Los productos cargados MUST conservar las fechas y usuarios de auditoría del archivo.
- **FR-012**: La carga MUST terminar con un resumen: categorías, subcategorías y productos (totales e
  insertados en esta ejecución), filas normalizadas, cargadas con aviso y rechazadas, y el detalle de
  cada fila rechazada o con aviso (línea, sourceId y motivos).
- **FR-013**: La carga es una siembra: cada fila se procesa una sola vez, identificada por su huella.
  Repetir la carga MUST procesar solo las filas cuya huella no está registrada; no duplica
  categorías, subcategorías, productos ni filas de origen, y respeta las ediciones y eliminaciones
  de los usuarios (un producto eliminado no se vuelve a crear).
- **FR-013a**: `./scripts/stack.sh reset` MUST devolver el sistema al estado original: borra los
  datos, aplica las migraciones y ejecuta la carga desde cero, conservando el `.env`.
- **FR-014**: La carga MUST crear los usuarios `admin@prueba.local` (admin) y `manager@prueba.local`
  (manager) con las contraseñas del PDF guardadas como hash; si ya existen, MUST NOT cambiarlos.

**Autenticación y sesión (HU-03)**

- **FR-015**: El login MUST recibir usuario y contraseña en el cuerpo de un `POST /auth/login` y
  devolver `{ accessToken }` firmado con HS256, con el rol del usuario y vigencia de una hora.
- **FR-016**: Un login fallido MUST devolver 401 con un único mensaje, sin revelar si el usuario
  existe.
- **FR-017**: Todos los endpoints de productos y categorías MUST exigir un token válido en
  `Authorization: Bearer`; sin token, con token inválido, con otro algoritmo o expirado: 401.
- **FR-018**: La sesión del navegador MUST guardarse en una cookie `httpOnly`, `SameSite=Strict` y
  `Secure` en producción, con la misma vigencia que el token. El servidor del Front MUST reenviar
  cada petición a la API con el token; el navegador MUST NOT recibirlo.
- **FR-019**: El servidor del Front MUST rechazar con 403 toda escritura cuyo header `Origin` no
  coincida con el origen de la aplicación.
- **FR-020**: Cerrar sesión MUST borrar la cookie y llevar a la pantalla de login.
- **FR-021**: Un comando de soporte MUST restablecer la contraseña de un usuario existente; con un
  usuario inexistente MUST terminar con error y sin cambios.
- **FR-022**: Las contraseñas MUST guardarse solo como hash argon2.

**Productos y categorías (HU-02, HU-04)**

- **FR-023**: La API MUST ofrecer: listar productos, ver el detalle por Id, crear, editar
  (`PUT`/`PATCH`) y eliminar con `DELETE /products/:id`; listar categorías y listar las
  subcategorías de una categoría.
- **FR-024**: upcCode, categoryCode y subCategoryCode MUST ser obligatorios al crear y al editar; si
  falta alguno, 400 indicando el campo. upcDescription es opcional.
- **FR-025**: upcCode MUST tener exactamente 12 dígitos (texto) y ser único en el catálogo; un
  duplicado devuelve 409. El dígito verificador no se exige, igual que en la carga.
- **FR-026**: La SubCategoría MUST pertenecer a la Categoría indicada; si no, 400. Una Categoría o
  SubCategoría inexistente también devuelve 400.
- **FR-027**: Un producto inexistente MUST devolver 404 en consultar, editar y eliminar.
- **FR-028**: La API MUST asignar la auditoría: al crear, fecha de alta y de modificación con la hora
  UTC actual, y AddedBy y ModifiedBy con el usuario del token; al editar, solo fecha de modificación y
  ModifiedBy. Los campos de auditoría que lleguen en la petición MUST ignorarse.
- **FR-029**: Toda fecha que la API recibe o devuelve MUST tener el formato UTC
  `YYYY-MM-DDTHH:mm:ssZ` sin milisegundos.
- **FR-030**: El rol admin MUST poder consultar, crear, editar y eliminar; el rol manager solo
  consultar. Una escritura de manager MUST devolver 403, decidido en la API.
- **FR-031**: El Front MUST ocultar crear, editar y eliminar al rol manager.
- **FR-032**: El Front MUST validar los campos obligatorios antes de enviar y mostrar los mensajes de
  la API (400, 404, 409) junto al campo o en la pantalla.
- **FR-033**: Eliminar MUST pedir confirmación en el Front antes de enviar la petición.
- **FR-034**: Un error inesperado MUST responder 500 con un mensaje genérico y un `requestId`; el
  detalle MUST registrarse solo en el log con el mismo `requestId`.
- **FR-035**: Las respuestas de la API MUST NOT incluir campos internos (hash de contraseña, filas
  crudas de origen).

**Extras (HU-E1 a HU-E3)**

- **FR-036**: MUST existir un comando documentado que ejecute las pruebas automatizadas que cubren
  lo indicado en la User Story 6.
- **FR-037**: `/health` MUST responder sin token con el estado de la API y de la base; con la base
  caída MUST responder servicio no disponible (503) sin detalles técnicos. El `docker-compose.yml`
  MUST usarlo como healthcheck de la API.
- **FR-038**: Al cambiar la Categoría en el formulario, el Front MUST cargar solo sus SubCategorías y
  limpiar la SubCategoría elegida.

**Operación**

- **FR-039**: Con Docker encendido, un único comando documentado de `./scripts/stack.sh` MUST: crear `.env` desde
  `.env.example` con un secreto JWT aleatorio si no existe, levantar base, API, Front y nginx,
  aplicar migraciones, ejecutar la carga e imprimir la URL y las credenciales de admin y manager.
- **FR-040**: El navegador MUST acceder al Front y a sus rutas de servidor por un único origen
  servido por nginx; la API MUST NOT habilitar CORS abierto.
- **FR-041**: El `.env` MUST NOT versionarse; `.env.example` MUST versionarse sin secretos reales.
- **FR-042**: Las sustituciones de la sección "Diferencias con el PDF" MUST documentarse en el
  `README.md`, junto con los comandos de arranque, carga, pruebas y restablecimiento de contraseña.

### Key Entities *(include if feature involves data)*

- **Categoría**: código único (`BEB`); tiene muchas SubCategorías. Su nombre es el código, porque el
  archivo no trae nombres.
- **SubCategoría**: código único (`BEB-ENE`); pertenece a una sola Categoría, la de su prefijo;
  tiene muchos Productos.
- **Producto**: Id propio, upcCode (12 dígitos, único), upcDescription (opcional), una SubCategoría,
  sourceId (opcional, no único) y auditoría: DateAdded, UpdatedDate, AddedBy, ModifiedBy.
- **Fila de origen (import_rows)**: una por cada fila del archivo: huella (única), número de línea,
  texto crudo, sourceId leído, estado (cargada, normalizada, cargada con aviso, rechazada), motivos y, si pasó al
  catálogo, el producto que generó.
- **Usuario**: correo como nombre de usuario, hash de contraseña y rol (admin o manager).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En un clon limpio con Docker encendido, un evaluador tiene el sistema listo y abre la
  URL impresa en menos de 5 minutos, con un solo comando.
- **SC-002**: La primera carga informa exactamente 5 categorías, 17 subcategorías, 109 productos y 11
  filas rechazadas, y las 120 filas del archivo quedan registradas con estado.
- **SC-003**: Una segunda carga inserta 0 registros y deja intactos los productos editados y
  eliminados; `./scripts/stack.sh reset` restaura los conteos de SC-002.
- **SC-004**: Un admin registra un producto nuevo en menos de 1 minuto desde la pantalla de
  productos.
- **SC-005**: El 100 % de las escrituras de un manager son rechazadas por el sistema, también cuando
  se envían sin usar la pantalla.
- **SC-006**: Ninguna respuesta del sistema expone el token al navegador, el secreto JWT, una
  contraseña o un detalle técnico de error.
- **SC-007**: Cada regla de negocio y cada regla de clasificación de la carga tiene al menos una
  prueba automatizada que pasa.
- **SC-008**: Soporte devuelve el acceso a un usuario que olvidó su contraseña con un solo comando.

## Assumptions

- Los usuarios son internos: la interfaz es una herramienta de operación (app interna), en español.
- Los conteos esperados se validan contra el `data/productos.csv` entregado. Si el archivo recibe
  filas nuevas, la carga procesa solo esas (decisión del usuario en la clarificación 1).
- En el Id 50 ambas filas se marcan con aviso, para que el resultado no dependa del orden.
- La primera fila del archivo que usa un UPC lo conserva; esto es lo único que depende del orden y es
  determinista para un mismo archivo.
- El dígito verificador UPC no se exige en ningún flujo; en la carga solo genera aviso.
- El nombre de usuario es el correo y el rol viaja en el token.
- La URL y las credenciales impresas por el arranque son de un entorno local de evaluación.
- No hay CRUD de Categorías, SubCategorías ni usuarios (fuera del alcance del PDF).
