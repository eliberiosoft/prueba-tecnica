# 05 · Plan técnico

## Prompt

```text
/speckit-plan
Raíz: npm workspaces. apps/api: NestJS + TypeORM con migraciones (synchronize: false), class-validator, @nestjs/jwt, argon2, csv-parse. apps/web: Next.js App Router, TypeScript, salida standalone. ESLint y Prettier en ambos. Versiones compatibles con Node 22.
API: módulos auth, users, categories, products, load y health. JwtAuthGuard global y RolesGuard. GET /products paginado. PUT exige upcCode, categoryCode y subCategoryCode. Carga transaccional con "npm run load -w apps/api".
Web: Route Handlers en /bff: login guarda el JWT en cookie httpOnly, logout la borra, y un proxy reenvía a la API (API_INTERNAL_URL) con Bearer. Middleware que redirige a login sin sesión.
services/docker-compose.yml: conserva el servicio db entregado (contenedor prueba-upc-db) y agrega api (Dockerfile multietapa, healthcheck /health), web (standalone) y nginx (services/nginx/nginx.conf en http://localhost con NGINX_PORT; / va a web:3001 y /api/ a api:3000 sin el prefijo; server_tokens off y cabeceras de seguridad). Puertos 3000 y 3001 publicados.
scripts/stack.sh (bash 3.2 de macOS, set -euo pipefail) con up|down|reset|logs|load: verifica Docker, crea .env desde .env.example con JWT_SECRET aleatorio si falta, usa docker compose --env-file .env -f services/docker-compose.yml, levanta con --build, espera estado sano, aplica migraciones, ejecuta la carga e imprime URL, credenciales y resumen. Atajos npm run stack:up, stack:down y stack:reset. Si nginx no se alcanza a hacer, stack.sh levanta solo db y la carga.
Simple: sin microservicios, CQRS ni Redis.
```

## Resumen

- `plan.md`: contexto técnico, Constitution Check (14 principios, gate superado antes y después del
  diseño), estructura de carpetas y orden de implementación en 8 fases con la contingencia.
- `research.md`: versiones consultadas en npm (NestJS 12, TypeORM 0.3, Next.js 16, TypeScript ~6.0
  porque typescript-eslint y ts-jest no admiten la 7), y decisiones de sesión, auth, carga, errores,
  configuración, contenedores, nginx y pruebas.
- `data-model.md`: tablas `categories`, `subcategories`, `products`, `import_rows` y `users`, con
  sus restricciones, y la tabla de reglas de clasificación (102 cargadas, 2 normalizadas, 5 con
  aviso, 11 rechazadas).
- `contracts/`: `api.md` (REST), `bff.md` (cookie, Origin, rutas y páginas) y `cli.md` (`stack.sh`,
  scripts y resumen de la carga).
- `quickstart.md`: validación de punta a punta por historia.
- Decisiones que conviene revisar: Next.js 16 llama `proxy.ts` al middleware; solo `PUT` (sin
  `PATCH`); cookie `Secure` cuando el origen es https; `stack.sh` regenera `JWT_SECRET` si es el del
  ejemplo (el `.env` local actual es una copia de `.env.example`).
- Copia en `ia/planes/plan/`.
