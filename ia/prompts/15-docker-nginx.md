# 15 · Dockerfile de la web y nginx como único origen

## Prompt

```text
Completa T026 y la parte de nginx de T027 en la rama feat/docker-nginx creada desde main. No toques main hasta el final.
1. apps/web/Dockerfile multietapa con la salida standalone (outputFileTracingRoot ya apunta a la raíz del workspace): instala con el package-lock de la raíz, compila solo apps/web, y la etapa final corre como el usuario node con node server.js en el puerto 3001.
2. services/nginx/nginx.conf: escucha en el 80; / va a web:3001 y /api/ a api:3000 quitando el prefijo; pasa Host, X-Forwarded-For, X-Forwarded-Proto y X-Request-Id; server_tokens off; cabeceras X-Content-Type-Options, X-Frame-Options y Referrer-Policy.
3. services/docker-compose.yml: agrega web (build con contexto en la raíz, API_INTERNAL_URL=http://api:3000, PUBLIC_ORIGIN=http://localhost:${NGINX_PORT:-80}, depende de api sana, con healthcheck) y nginx (nginx:alpine, puerto ${NGINX_PORT:-80}:80, depende de web sana). No cambies db ni api. El puerto 80 está libre.
4. scripts/stack.sh: up construye y levanta todo en Docker (ya no arranca la web con npm), espera a que esté sano, aplica migraciones, ejecuta la carga e imprime http://localhost como URL principal. down, reset y logs incluyen web y nginx.
5. Verifica con ./scripts/stack.sh reset y up: login por http://localhost con admin (la cookie se crea y el Origin se acepta), listado, crear y eliminar, 403 como manager, y GET http://localhost/api/health.
6. Solo si todo pasa: actualiza README y research.md (un solo origen en http://localhost; T026 y T027 hechas), marca las tareas en tasks.md, guarda este prompt en ia/prompts, git checkout main, git merge --no-ff feat/docker-nginx y push. Si algo falla, no unas: push de la rama y dime qué quedó pendiente.
Un commit por paso, separando apps/web, services/ y scripts/.
```

Respuesta del usuario a la pregunta sobre el puerto 80: "Cambiar el puerto por defecto".

## Resumen

- Rama `feat/docker-nginx` desde `main`. Commits: Dockerfile de la web (standalone, usuario `node`,
  `node server.js` en el 3001), `nginx.conf`, servicios `web` y `nginx` en el compose (sin tocar
  `db` ni `api`; la web no publica el 3001) y `stack.sh` con todo en Docker.
- El puerto 80 no estaba libre: lo ocupa el Apache del sistema de macOS (`/usr/sbin/httpd`, root).
  No se detuvo. Por decisión del usuario, el puerto por defecto de nginx pasó a 8088 en el compose,
  `stack.sh` y `.env.example` (y en el `.env` local, que no se versiona).
- Verificación con `reset` y `up` en `http://localhost:8088`: cabeceras de nginx y
  `server_tokens off`, `/api/health` ok, login de admin con cookie `HttpOnly` y `Origin` aceptado
  (sin `Origin`, 403), listado, crear (201) y eliminar (204), 403 del manager, redirección a login
  conservando el puerto, y el 3001 sin publicar.
- README, `research.md` (§9 y §12) y `tasks.md` (T026 y T027) actualizados; unión a `main` con
  `--no-ff`.
