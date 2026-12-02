# Quickstart: validación de punta a punta

Guía para comprobar que la funcionalidad cumple la especificación. Contratos en
[contracts/](contracts/) y modelo en [data-model.md](data-model.md).

## Requisitos

- Docker Desktop encendido; puertos libres 80 (o `NGINX_PORT`), 3000, 3001 y 5432.
- Node 22 y npm (solo para pruebas y desarrollo local).

## 1. Arranque (User Story 5)

```bash
./scripts/stack.sh up
```

Esperado: crea `.env` con un `JWT_SECRET` aleatorio, levanta db, api, web y nginx, aplica
migraciones, ejecuta la carga e imprime la URL `http://localhost`, las credenciales y el resumen
(5 categorías, 17 subcategorías, 109 productos, 11 rechazadas).

Repetirlo: termina sin errores, conserva el `.env` y el resumen muestra 0 nuevos.

## 2. Carga (User Story 1)

```bash
./scripts/stack.sh load
docker exec prueba-upc-db psql -U prueba -d productos_upc -c \
  "select status, count(*) from import_rows group by status order by status"
```

Esperado: `LOADED 102`, `NORMALIZED 2`, `REJECTED 11`, `WARNING 5`; 120 filas en total, y la
segunda ejecución de la carga no agrega nada.

Siembra: elimina un producto cargado desde la UI, ejecuta `./scripts/stack.sh load` y comprueba que
no vuelve. `./scripts/stack.sh reset` lo restaura.

## 3. Autenticación (User Story 2)

```bash
curl -i -X POST http://localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"admin@prueba.local","password":"Admin123!"}'        # 200 { accessToken }
curl -i -X POST http://localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"nadie@prueba.local","password":"x"}'                 # 401, mismo mensaje
curl -i http://localhost:3000/products                                  # 401
```

En el navegador: inicia sesión en `http://localhost`; en las herramientas de desarrollo, la cookie
`session` es `HttpOnly` y `localStorage` está vacío. Cerrar sesión vuelve a `/login`.

Restablecer contraseña:

```bash
docker compose --env-file .env -f services/docker-compose.yml exec api \
  npm run user:reset-password -- manager@prueba.local
```

## 4. Productos como admin (User Story 3)

En `http://localhost` con admin: lista paginada, detalle, alta, edición y eliminación con
confirmación. Comprobar:

- Guardar sin UPC, categoría o subcategoría: el formulario lo indica; la API responde 400 si se
  fuerza.
- UPC existente (`795106933306`): mensaje "El código UPC ya existe" (409).
- `/products/999999`: mensaje de producto inexistente (404).
- Tras crear o editar, la fecha y el usuario de auditoría son los del servidor y de la sesión.

## 5. Manager (User Story 4)

Con manager: lista y detalle sin botones de escritura. Con su token:

```bash
curl -i -X DELETE http://localhost:3000/products/1 -H "Authorization: Bearer $TOKEN_MANAGER"  # 403
```

## 6. Extras

```bash
npm test                                  # HU-E1: todas las pruebas pasan
curl -i http://localhost/api/health       # HU-E2: 200 { status: ok, database: ok }
docker stop prueba-upc-db && curl -i http://localhost:3000/health   # 503
docker start prueba-upc-db
```

HU-E3: en el formulario, al cambiar la categoría la lista de subcategorías se recarga y la selección
se limpia.

## 7. Seguridad

- `curl -I http://localhost` no muestra la versión de nginx y trae las cabeceras de seguridad.
- `curl -i -H 'Origin: https://otro.example' -X OPTIONS http://localhost:3000/products` no devuelve
  `Access-Control-Allow-Origin`.
- Una escritura en `/bff/products` con `Origin` ajeno responde 403.
- `git ls-files .env` no devuelve nada.
