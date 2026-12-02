# 06 · Tareas

## Prompt

```text
/speckit-tasks Fases en este orden:
1. Base: apps/api y apps/web dentro del workspace, API conectada a db, ESLint y Prettier.
2. HU-01: modelo, migraciones y carga.
3. HU-03: login, guards y roles.
4. HU-02 API: CRUD y errores.
5. Front: /bff y cookie, login y logout, tabla, detalle, formulario con HU-E3, eliminar con confirmación y vista de manager; termina con /impeccable polish.
6. Infraestructura: Dockerfiles, /health (HU-E2), nginx, compose y scripts/stack.sh.
7. HU-E1: completar pruebas y documentar el comando.
8. README (levantar, carga, credenciales, ejemplo de login, supuestos y decisiones) e ia/.
Pruebas de cada regla en su fase. Tareas de 10 a 20 minutos, con su mensaje de commit. Máximo 30.
```

## Resumen

- `specs/001-catalogo-productos-upc/tasks.md` (copia en `ia/planes/tasks.md`): 30 tareas en las 8
  fases pedidas: base 4, HU-01 6, HU-03 3, HU-02 API 5, Front 6, infraestructura 4, HU-E1 1 y
  entrega 1.
- Cada tarea lleva sus archivos, sus pruebas (en el mismo commit) y su mensaje de commit; ninguna
  mezcla `apps/api`, `apps/web` y `services/`.
- Checkpoints por fase con `/simplify` en las de API, `/impeccable polish` al cerrar el Front,
  `/code-review` y `/security-review` antes de entregar, y push con revisión del usuario.
- Las tareas sin historia del PDF no llevan sufijo `(HU-XX)`.
