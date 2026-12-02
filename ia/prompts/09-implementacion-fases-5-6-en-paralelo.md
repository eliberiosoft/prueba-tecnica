# 09 · Implementación de las fases 5 y 6 en paralelo

## Prompts

Primer intento (interrumpido por el usuario antes de escribir código):

```text
/speckit-implement Fase 5 (T019 a T023), prioridad máxima: el Front es obligatorio y quedan 80 minutos. Trabaja contra la API ya implementada y los contratos de specs/001-catalogo-productos-upc. Por cada tarea: implementa, prueba con lint y pruebas de apps/web, márcala en tasks.md y haz commit. Haz push al terminar cada tarea, no solo al final. Omite T024 (/impeccable) salvo que termines antes de las 10:10 p. m. Al terminar, levanta la API y la web y dime cómo probar a mano: login de admin y de manager, tabla, detalle, crear, editar, eliminar y logout. Detente.
```

Prompt vigente:

```text
/speckit-implement Implementa la fase 5 y la fase 6 en paralelo con dos subagentes, cada uno con rutas exclusivas:

Subagente Front, fase 5 (T019 a T023): solo apps/web. Trabaja contra la API ya implementada y los contratos de specs/001-catalogo-productos-upc. Prueba con lint y pruebas de apps/web.

Subagente Infraestructura, fase 6: solo apps/api, services/ y scripts/. Haz T025 (/health con el estado de la base, Dockerfile de la API y servicio api en services/docker-compose.yml con healthcheck a /health, HU-E2) y T028 (scripts/stack.sh: up levanta db y api en Docker, aplica migraciones, ejecuta la carga, arranca la web con npm en el puerto 3001 e imprime URL y credenciales; también down, reset y logs). T026 y la parte de nginx de T027 quedan fuera del alcance de esta entrega. Prueba con lint y pruebas de apps/api, y ejecuta stack.sh reset y up.

Reglas para los dos:
- Un commit por tarea, solo con sus rutas (git commit -- <rutas>). Si el índice de git está ocupado, reintenta.
- Ninguno edita tasks.md, research.md ni ia/.
- Push después de cada commit; si lo rechaza, git pull --rebase y reintenta.

Cuando terminen los dos: marca las tareas en tasks.md (T026 y la parte de nginx de T027 como fuera del alcance), anota el recorte en research.md y en ia/README.md, haz commit y push. Luego dime cómo probar a mano: ./scripts/stack.sh up, login de admin y de manager, tabla, detalle, crear, editar, eliminar y logout. Deja T024 (/impeccable) para cuando te avise. Detente.
```

## Resumen

- Dos subagentes en paralelo con rutas exclusivas; cada uno hizo commit solo de sus rutas y push
  después de cada commit.
- Front (solo `apps/web`): T019–T023 en 5 commits. BFF con cookie `httpOnly` y verificación de
  `Origin`, proxy de navegación, login y logout, tabla paginada según el rol, detalle, eliminación
  con `<dialog>` y formulario con selección dependiente. 54 pruebas Jest. El JWT se decodifica sin
  jose (jose 6 es solo ESM y Jest no lo carga en Node 22).
- Infraestructura (solo `apps/api`, `services/`, `scripts/`): `/health` con 200/503 y Dockerfile de
  la API; servicio `api` en el compose con healthcheck; `scripts/stack.sh up|down|reset|logs|load`.
  `reset` y un segundo `up` verificados: 5/17/109/11 y luego 0 nuevos.
- Recorte por decisión del usuario: T026 y la parte de nginx de T027 quedan fuera de esta entrega
  (anotado en `tasks.md`, `research.md` §12 y `ia/README.md`).
- Verificación final por el puerto 3001: login de admin y de manager por el BFF con cookie
  `HttpOnly`; el admin ve crear, editar y eliminar, el manager no; sin sesión redirige a `/login`.
- T024 (`/impeccable`) queda pendiente hasta que el usuario lo indique.
