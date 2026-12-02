# 10 · README para el evaluador

## Prompt

```text
/speckit-implement T030. Reescribe README.md para el evaluador:
- Requisitos: Docker y Node 22.
- Levantar con ./scripts/stack.sh up (y down, reset y logs); URL y credenciales de admin y manager.
- Cómo ejecutar la carga y qué resumen esperar (5, 17, 109 y 11), con la tabla de filas rechazadas o con aviso y su motivo.
- Ejemplo de login con curl contra POST /auth/login y de una consulta con Bearer.
- Endpoints de la API.
- Cómo ejecutar las pruebas.
- Supuestos y decisiones: la tabla de requisitos del PDF sustituidos, con el riesgo y qué se hizo; NestJS 11; la carga que se procesa una vez por huella; lo que quedó fuera del alcance (nginx y Dockerfile de la web) y por qué.
- Estructura del repositorio y enlace a ia/.
Breve y verificable: cada comando del README debe funcionar tal cual. Haz commit docs(readme) y push.
```

## Resumen

- `README.md` reescrito con requisitos, arranque, carga (resumen y tabla de filas rechazadas, con
  aviso y normalizadas), curl de login y consulta con Bearer, endpoints, restablecimiento de
  contraseña, pruebas, supuestos y decisiones, estructura y enlace a `ia/`.
- Cada comando se ejecutó tal cual antes del commit: `stack.sh load`, el login y la consulta con
  curl, `/health`, la consulta SQL de estados, `user:reset-password` (contraseña de manager
  restablecida a la original), `npm test` (148 API + 54 web), `npm run test:e2e -w apps/api` (21) y
  `npm run lint`.
- T030 marcada en `tasks.md`.
