# 08 · Implementación de las fases 3 y 4

## Prompt

```text
/speckit-implement Fases 3 y 4 seguidas (T011 a T018), sin /simplify por tiempo. Otra sesión trabaja en apps/web al mismo tiempo: no toques apps/web y haz cada commit solo con tus rutas (git add apps/api ... o git commit -- <rutas>). Por cada tarea: implementa, prueba, márcala en tasks.md y haz commit. Al terminar: lint y pruebas solo de apps/api (-w apps/api), push, git log --oneline y un curl de ejemplo de login, 401, 403, 409 y 404. Detente.
```

## Resumen

- T011–T018 hechas, una por commit, sin tocar `apps/web`. Cada commit incluye solo `apps/api`, la
  línea de la tarea en `tasks.md` (partiendo de `HEAD`, para no arrastrar cambios de la otra sesión)
  y `package-lock.json` cuando cambió.
- Fase 3: `POST /auth/login` con JWT HS256 de 1 h y 401 único (verifica contra un hash fijo si el
  usuario no existe); guards globales JWT (solo HS256, Bearer) y de roles; comando
  `npm run user:reset-password -w apps/api -- <usuario>` que pide la contraseña sin mostrarla.
- Fase 4: middleware de `X-Request-Id`, filtro global (500 genérico con `requestId`, detalle en el
  log) y JSON mal formado traducido; `GET /categories` y subcategorías; `GET /products` paginado,
  detalle, `POST`, `PUT` (UPC único con 409, clasificación validada, auditoría de la API) y
  `DELETE`.
- `ApiModule` separado de `AppModule` para que el e2e use la misma configuración HTTP sin base de
  datos. 143 pruebas unitarias y 21 e2e.
- Sin `/simplify` por pedido del usuario.
