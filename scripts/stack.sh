#!/usr/bin/env bash
# Levanta, carga, detiene y reinicia el Catálogo de Productos UPC con un solo comando.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"
ENV_EXAMPLE_FILE="$ROOT_DIR/.env.example"
COMPOSE_FILE="$ROOT_DIR/services/docker-compose.yml"
STATE_DIR="$ROOT_DIR/.stack"
WEB_PID_FILE="$STATE_DIR/web.pid"
WEB_LOG_FILE="$STATE_DIR/web.log"

JWT_SECRET_PLACEHOLDER="cambiar-por-secreto-aleatorio"
JWT_SECRET_BYTES=32
SERVICE_TIMEOUT_SECONDS=180
WEB_TIMEOUT_SECONDS=90
WEB_STOP_TIMEOUT_SECONDS=15
POLL_INTERVAL_SECONDS=2
FAILURE_LOG_LINES=50

API_PORT=3000
WEB_PORT=3001
API_URL="http://localhost:$API_PORT"
WEB_URL="http://localhost:$WEB_PORT"

usage() {
  cat <<EOF
Uso: $(basename "$0") <subcomando>

  up      Levanta base de datos, API y web; migra, carga el CSV e imprime la URL
  down    Detiene todo y conserva los datos
  reset   Borra los datos y vuelve a levantar todo (conserva el .env)
  logs    Muestra los logs de la API y la base de datos en seguimiento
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

web_pid() {
  if [ -f "$WEB_PID_FILE" ]; then
    cat "$WEB_PID_FILE"
  fi
}

web_is_running() {
  local pid
  pid="$(web_pid)"
  [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null
}

port_in_use() {
  lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1
}

stop_web() {
  if web_is_running; then
    info "Deteniendo la web"
    kill -TERM -- "-$(web_pid)" 2>/dev/null || kill -TERM "$(web_pid)" 2>/dev/null || true
  fi
  rm -f "$WEB_PID_FILE"
  local waited=0
  while port_in_use "$WEB_PORT"; do
    if [ "$waited" -ge "$WEB_STOP_TIMEOUT_SECONDS" ]; then
      fail "el puerto $WEB_PORT sigue ocupado por otro proceso; libéralo y vuelve a intentarlo"
    fi
    sleep 1
    waited=$((waited + 1))
  done
}

install_dependencies() {
  if [ ! -d "$ROOT_DIR/node_modules" ]; then
    info "Instalando dependencias de npm"
    (cd "$ROOT_DIR" && npm ci)
  fi
}

web_environment() {
  export NODE_ENV=production
  export API_INTERNAL_URL="$API_URL"
  export PUBLIC_ORIGIN="$WEB_URL"
}

build_web() {
  info "Compilando la web"
  (cd "$ROOT_DIR" && web_environment && npm run build -w apps/web)
}

start_web() {
  info "Arrancando la web en $WEB_URL"
  mkdir -p "$STATE_DIR"
  set -m
  (cd "$ROOT_DIR" && web_environment && exec nohup npm run start -w apps/web) >"$WEB_LOG_FILE" 2>&1 &
  echo "$!" >"$WEB_PID_FILE"
  set +m
}

wait_web() {
  local waited=0
  until curl -s -o /dev/null "$WEB_URL"; do
    if ! web_is_running || [ "$waited" -ge "$WEB_TIMEOUT_SECONDS" ]; then
      echo "La web no respondió en $WEB_URL. Últimas líneas de $WEB_LOG_FILE:" >&2
      tail -n "$FAILURE_LOG_LINES" "$WEB_LOG_FILE" >&2
      exit 1
    fi
    sleep 1
    waited=$((waited + 1))
  done
}

print_ready() {
  cat <<EOF

Catálogo de Productos UPC listo en $WEB_URL
  admin@prueba.local   / Admin123!    (admin: consultar, crear, editar y eliminar)
  manager@prueba.local / Manager123!  (manager: solo consultar)
API directa: $API_URL   Salud: $API_URL/health
Log de la web: $WEB_LOG_FILE
EOF
  printf '%s\n' "$1"
}

cmd_up() {
  require_docker
  prepare_env
  info "Levantando base de datos y API"
  compose up -d --build db api
  wait_healthy db
  wait_healthy api
  info "Aplicando migraciones"
  compose exec -T api npm run --silent migration:run
  info "Cargando el CSV"
  local summary
  summary="$(run_load)"
  install_dependencies
  stop_web
  build_web
  start_web
  wait_web
  print_ready "$summary"
}

cmd_down() {
  require_docker
  prepare_env
  stop_web
  compose down
}

cmd_reset() {
  require_docker
  prepare_env
  stop_web
  info "Borrando contenedores y datos"
  compose down -v
  cmd_up
}

cmd_logs() {
  require_docker
  prepare_env
  echo "Log de la web: $WEB_LOG_FILE"
  compose logs -f api db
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
