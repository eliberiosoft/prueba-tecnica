# Contrato de comandos

## `scripts/stack.sh`

Bash 3.2 (el de macOS), `set -euo pipefail`. Ejecuta
`docker compose --env-file .env -f services/docker-compose.yml …` desde la raíz del repo.

| Subcomando | Qué hace |
|---|---|
| `up` | Verifica Docker; prepara `.env`; `up -d --build`; espera a que los servicios estén sanos; aplica migraciones; ejecuta la carga; imprime URL, credenciales y resumen de la carga |
| `down` | Detiene y elimina los contenedores; conserva los datos |
| `reset` | `down -v` (borra los datos) y luego `up` completo; conserva el `.env` |
| `logs` | Muestra los logs de los servicios (seguimiento) |
| `load` | Ejecuta la carga en el contenedor de la API e imprime el resumen |

- Sin subcomando o con uno desconocido: muestra el uso y termina con código 1.
- Docker no disponible: "Docker no está disponible. Enciende Docker Desktop y vuelve a intentarlo."
  y código 1.
- Preparar `.env`: si no existe, lo copia de `.env.example`. Si `JWT_SECRET` está vacío, es el
  marcador o es igual al de `.env.example`, lo reemplaza por `openssl rand -hex 32`.
- Si un servicio no queda sano en el tiempo de espera, muestra sus últimos logs y termina con
  código 1.

Salida final de `up`:

```text
Catálogo de Productos UPC listo en http://localhost
  admin@prueba.local   / Admin123!    (admin: consultar, crear, editar y eliminar)
  manager@prueba.local / Manager123!  (manager: solo consultar)
API directa: http://localhost:3000   Salud: http://localhost/api/health
<resumen de la carga>
```

Atajos en el `package.json` raíz: `npm run stack:up`, `npm run stack:down`, `npm run stack:reset`.

## Scripts de `apps/api`

| Comando | Qué hace |
|---|---|
| `npm run migration:run -w apps/api` | Aplica las migraciones pendientes |
| `npm run load -w apps/api` | Ejecuta la carga del CSV (`CSV_PATH`, por defecto `data/productos.csv`) |
| `npm run user:reset-password -w apps/api -- <usuario>` | Pide la contraseña nueva dos veces sin mostrarla y la guarda como hash; usuario inexistente → código 1 sin cambios |

En Docker se ejecutan con `docker compose … exec api npm run <script>`.

### Resumen de la carga

```text
Carga finalizada
  Categorías:     5 (nuevas: 5)
  Subcategorías: 17 (nuevas: 17)
  Productos:    109 (nuevos: 109)
  Filas leídas: 120 (nuevas: 120)
    cargadas 102 · normalizadas 2 · con aviso 5 · rechazadas 11
  Rechazadas:
    línea 17  Id 2    Copia exacta de la línea 3
    …
  Con aviso:
    línea 59  Id 50   Id de origen repetido en la línea 96
    …
```

En una segunda ejecución todas las cifras "nuevas" son 0 y no se listan filas.

## Scripts de la raíz

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila los dos workspaces |
| `npm run lint` | ESLint en los dos workspaces |
| `npm run format:check` | Prettier en modo comprobación |
| `npm test` | Pruebas de los dos workspaces |
