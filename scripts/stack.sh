#!/usr/bin/env bash
# Levanta, carga, detiene y reinicia el Catálogo de Productos UPC con un solo comando.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"
ENV_EXAMPLE_FILE="$ROOT_DIR/.env.example"
COMPOSE_FILE="$ROOT_DIR/services/docker-compose.yml"

JWT_SECRET_PLACEHOLDER="cambiar-por-secreto-aleatorio"
JWT_SECRET_BYTES=32
SERVICE_TIMEOUT_SECONDS=300
POLL_INTERVAL_SECONDS=2
FAILURE_LOG_LINES=50

SERVICES=(db api web nginx)
NGINX_DEFAULT_PORT=8088
HTTP_STANDARD_PORT=80
API_URL="http://localhost:3000"

usage() {
  cat <<EOF
Uso: $(basename "$0") <subcomando>

  up      Construye y levanta base de datos, API, web y nginx; migra, carga el CSV e imprime la URL
  down    Detiene todo y conserva los datos
  reset   Borra los datos y vuelve a levantar todo (conserva el .env)
  logs    Muestra los logs de todos los servicios en seguimiento
  load    Ejecuta la carga del CSV e imprime el resumen
EOF
}

info() {
  printf '==> %s\n' "$1"
}

fail() {
  printf 'Error: %s\n' "$1" >&2
  exit 1
}

compose() {
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
}

require_docker() {
  if ! docker info >/dev/null 2>&1; then
    echo "Docker no está disponible. Enciende Docker Desktop y vuelve a intentarlo." >&2
    exit 1
  fi
}

read_env_value() {
  local key="$1" file="$2"
  { grep -E "^${key}=" "$file" || true; } | tail -n 1 | cut -d= -f2- | tr -d "\"'"
}

replace_jwt_secret() {
  local secret
  secret="$(openssl rand -hex "$JWT_SECRET_BYTES")"
  if grep -qE '^JWT_SECRET=' "$ENV_FILE"; then
    sed -i.bak "s/^JWT_SECRET=.*/JWT_SECRET=${secret}/" "$ENV_FILE"
    rm -f "$ENV_FILE.bak"
  else
    printf 'JWT_SECRET=%s\n' "$secret" >>"$ENV_FILE"
  fi
}

prepare_env() {
  if [ ! -f "$ENV_FILE" ]; then
    info "Creando .env a partir de .env.example"
    cp "$ENV_EXAMPLE_FILE" "$ENV_FILE"
  fi
  local current example
  current="$(read_env_value JWT_SECRET "$ENV_FILE")"
  example="$(read_env_value JWT_SECRET "$ENV_EXAMPLE_FILE")"
  if [ -z "$current" ] || [ "$current" = "$JWT_SECRET_PLACEHOLDER" ] || [ "$current" = "$example" ]; then
    info "Generando un JWT_SECRET aleatorio en .env"
    replace_jwt_secret
  fi
}

service_health() {
  local container
  container="$(compose ps -q "$1")"
  if [ -z "$container" ]; then
    echo "missing"
    return
  fi
  docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container"
}

wait_healthy() {
  local service="$1" waited=0
  info "Esperando a que $service esté sano"
  until [ "$(service_health "$service")" = "healthy" ]; do
    if [ "$waited" -ge "$SERVICE_TIMEOUT_SECONDS" ]; then
      echo "El servicio $service no quedó sano en ${SERVICE_TIMEOUT_SECONDS}s. Últimos logs:" >&2
      compose logs --tail "$FAILURE_LOG_LINES" "$service" >&2
      exit 1
    fi
    sleep "$POLL_INTERVAL_SECONDS"
    waited=$((waited + POLL_INTERVAL_SECONDS))
  done
}

run_load() {
  compose exec -T api npm run --silent load
}

app_url() {
  local port="${NGINX_PORT:-$(read_env_value NGINX_PORT "$ENV_FILE")}"
  port="${port:-$NGINX_DEFAULT_PORT}"
  if [ "$port" = "$HTTP_STANDARD_PORT" ]; then
    echo "http://localhost"
  else
    echo "http://localhost:$port"
  fi
}

print_ready() {
  local url
  url="$(app_url)"
  cat <<EOF

Catálogo de Productos UPC listo en $url
  admin@prueba.local   / Admin123!    (admin: consultar, crear, editar y eliminar)
  manager@prueba.local / Manager123!  (manager: solo consultar)
Salud: $url/api/health   API directa: $API_URL
EOF
  printf '%s\n' "$1"
}

cmd_up() {
  require_docker
  prepare_env
  info "Construyendo y levantando ${SERVICES[*]}"
  compose up -d --build "${SERVICES[@]}"
  local service
  for service in "${SERVICES[@]}"; do
    wait_healthy "$service"
  done
  info "Aplicando migraciones"
  compose exec -T api npm run --silent migration:run
  info "Cargando el CSV"
  local summary
  summary="$(run_load)"
  print_ready "$summary"
}

cmd_down() {
  require_docker
  prepare_env
  compose down
}

cmd_reset() {
  require_docker
  prepare_env
  info "Borrando contenedores y datos"
  compose down -v
  cmd_up
}

cmd_logs() {
  require_docker
  prepare_env
  compose logs -f "${SERVICES[@]}"
}

cmd_load() {
  require_docker
  prepare_env
  run_load
}

main() {
  case "${1:-}" in
    up) cmd_up ;;
    down) cmd_down ;;
    reset) cmd_reset ;;
    logs) cmd_logs ;;
    load) cmd_load ;;
    *)
      usage >&2
      exit 1
      ;;
  esac
}

main "$@"
