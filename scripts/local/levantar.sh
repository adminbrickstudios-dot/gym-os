#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
# Levanta Gym OS entero en tu compu, sin proyecto de Supabase:
#   base local + supabase-local (auth y RPC) + la app en modo desarrollo.
#
#   scripts/local/levantar.sh            levanta todo (y siembra si la base está vacía)
#   scripts/local/levantar.sh nueva      borra la base, siembra de cero y levanta
#   scripts/local/levantar.sh parar      apaga supabase-local y la app
#
# Después: http://demo.localhost:3123 (landing), /ingresar, /panel
#          http://localhost:3123/admin (super admin)
# Usuarios: los imprime al final (contraseña demo-gymos).
# Necesita PGHOST/PGPORT/PGUSER de un Postgres 15+ (ver CLAUDE.md).
# ═══════════════════════════════════════════════════════════════════
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p .local
PUERTO_APP="${PUERTO_APP:-3123}"
PUERTO_SUPABASE="${PUERTO_SUPABASE:-54321}"
PUERTO_MP="${PUERTO_MP:-$((PUERTO_SUPABASE + 10))}"   # simulador de MercadoPago (PAY-1)

parar() {
  if [[ -f ".local/$1.pid" ]]; then kill "$(cat ".local/$1.pid")" 2>/dev/null || true; rm -f ".local/$1.pid"; fi
}
# Matar el pid de npx no alcanza: `next dev` (hijo) sigue vivo con el puerto tomado y
# la app vieja seguía respondiendo. Se libera el puerto, sea quien sea que lo tenga.
liberar_puerto() {
  # Windows (Git Bash): lsof/fuser/pgrep no existen y kill no ve procesos de Windows; se usa PowerShell y taskkill.
  if command -v powershell.exe >/dev/null 2>&1 && ! command -v lsof >/dev/null 2>&1; then
    local wp
    wp="$(powershell.exe -NoProfile -Command "(Get-NetTCPConnection -LocalPort $1 -State Listen -ErrorAction SilentlyContinue).OwningProcess" 2>/dev/null | tr -d '\015' | grep -E '^[0-9]+$' | sort -u || true)"
    for p in $wp; do taskkill //F //T //PID "$p" >/dev/null 2>&1 || true; done
    sleep 1
    return 0
  fi
  # Junta lo que encuentre cada herramienta: en algunos contenedores lsof no ve los procesos y fuser sí.
  local pids
  pids="$(lsof -ti "tcp:$1" 2>/dev/null || true) $(fuser "$1/tcp" 2>/dev/null || true)"
  [[ "$1" == "$PUERTO_APP" ]] && pids="$pids $(pgrep -f "next (dev|start) -p $1" || true)"
  pids="$(echo $pids | tr ' ' '\n' | grep -E '^[0-9]+$' | sort -u | tr '\n' ' ' || true)"
  [[ -n "${pids// /}" ]] && kill $pids 2>/dev/null || true
  for _ in $(seq 1 20); do curl -s -o /dev/null "http://localhost:$1/" || return 0; sleep 0.5; done
  [[ -n "${pids// /}" ]] && kill -9 $pids 2>/dev/null || true
  sleep 1
  if curl -s -o /dev/null "http://localhost:$1/"; then echo "✗ El puerto $1 sigue ocupado por otro proceso: cerralo y volvé a correr esto."; exit 1; fi
}
esperar() {   # esperar <url> <nombre>
  for _ in $(seq 1 60); do curl -s -o /dev/null "$1" && return 0; sleep 0.5; done
  echo "✗ $2 no respondió en $1 (ver .local/$2.log)"; exit 1
}

case "${1:-}" in
  parar) parar supabase; parar mp; parar app; liberar_puerto "$PUERTO_APP"; liberar_puerto "$PUERTO_SUPABASE"; liberar_puerto "$PUERTO_MP"; echo "Apagado."; exit 0 ;;
  nueva) scripts/db/local.sh nueva; rm -rf .local/storage ;;   # base nueva: sin archivos de antes
esac

URL="$(scripts/db/local.sh url)"
eval "$(node scripts/local/supabase-local.mjs claves | sed 's/^/export /')"

parar supabase
liberar_puerto "$PUERTO_SUPABASE"
node scripts/local/supabase-local.mjs --url "$URL" --puerto "$PUERTO_SUPABASE" > .local/supabase.log 2>&1 &
echo $! > .local/supabase.pid
esperar "http://127.0.0.1:$PUERTO_SUPABASE/" supabase

if [[ "$(psql -Atc "select count(*) from public.gimnasios where slug = 'demo'" "$URL" | tr -d '\015')" == "0" ]]; then
  node scripts/datos/sembrar-demo.mjs --url "$URL" --dominio localhost --socios "${SOCIOS_DEMO:-300}"
fi
node scripts/datos/usuarios-demo.mjs --url "$URL" --supabase "http://127.0.0.1:$PUERTO_SUPABASE" --servicio "$SUPABASE_SERVICE_ROLE_KEY"
# Pase 2.0: Pista es el único estilo (26/11). MODO_DEMO elige el modo de todos los gimnasios de la base local (oscuro por defecto). La columna
# estilo queda en 'pista' como en producción hasta que la publicación B la saque.
psql -qc "update public.configuracion_gimnasio set estilo = 'pista', modo = '${MODO_DEMO:-oscuro}'" "$URL"
echo "Gimnasios de la base local en modo ${MODO_DEMO:-oscuro}."
# Pista Semáforo (24/11): como en producción, la llave pista_semaforo prendida en los [demo] (el seed corre después de la migración que la prende).
# SEMAFORO_DEMO=no la deja apagada: Pista como la tiene hoy un gimnasio real.
if [[ "${SEMAFORO_DEMO:-si}" == "si" ]]; then
  psql -qc "insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'pista_semaforo', true, now(), now() from public.gimnasios where es_demo on conflict (gimnasio_id, clave) do update set activa = true" "$URL"
else
  psql -qc "update public.funciones_nuevas_gimnasio set activa = false where clave = 'pista_semaforo'" "$URL"
fi
# Pase 2.0 · organización (26/11): ORGANIZACION_DEMO=si prende la llave pase_2_organizacion en los [demo] (menú en bloques y ver sin entrar).
# Por defecto "no": la llave apagada, como la tiene hoy Temple Gym (las pantallas de siempre).
if [[ "${ORGANIZACION_DEMO:-si}" == "si" ]]; then
  psql -qc "insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'pase_2_organizacion', true, now(), now() from public.gimnasios where es_demo on conflict (gimnasio_id, clave) do update set activa = true" "$URL"
else
  psql -qc "update public.funciones_nuevas_gimnasio set activa = false where clave = 'pase_2_organizacion'" "$URL"
fi
echo "Llave pase_2_organizacion en los demo: ${ORGANIZACION_DEMO:-si}."
# Vuelta grande · ítem 11: "Algo especial" (precio acordado y planes privados) prendido en los [demo], como en producción (el seed corre
# después de la migración que la prende).
# Ítems 20 y 24 (opinión después de la clase, pantalla del gimnasio): igual, prendidos en los [demo] como en producción.
for clave in socios_2 hoy_2 algo_especial opinion_clase pantalla_gimnasio prospectos_embudo riesgo_puntaje primer_mes pases_externos mejoras_listas origen_altas cantina cantina_2 planes_2 clases_2 interesados_2 rutinas_2 resultado_2 sueldos_2 novedades_d2 app_2 puerta_2 tv_2 kiosco_2 trae_amigo; do
  psql -qc "insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, '$clave', true, now(), now() from public.gimnasios where es_demo on conflict (gimnasio_id, clave) do update set activa = true" "$URL"
done
# Historial de entradas (8 semanas) y de dónde vino cada socio, solo en los [demo]: las fichas dibujan "Veces por semana" y "Vino por" con datos.
psql -q -f scripts/datos/historial-demo.sql "$URL" || echo "(historial demo: no se pudo)"
psql -q -f scripts/datos/demo-d2.sql "$URL" || echo "(demo d2: no se pudo)"
# Diseño 2 (16/12): la llave diseno_2 prendida en los [demo] como en producción. DISENO2_DEMO=no la apaga, para probar que sin ella todo queda idéntico a hoy.
if [[ "${DISENO2_DEMO:-si}" == "si" ]]; then
  psql -qc "insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'diseno_2', true, now(), now() from public.gimnasios where es_demo on conflict (gimnasio_id, clave) do update set activa = true" "$URL"
else
  psql -qc "update public.funciones_nuevas_gimnasio set activa = false, cambiada_en = now() where clave = 'diseno_2'" "$URL"
fi
echo "Llave diseno_2 en los demo: ${DISENO2_DEMO:-si}."
# Caja nueva (17/12): igual que diseno_2, apagada por defecto (los recorridos de Caja y Vender fijan las pantallas de siempre); los caja2-* la prenden solos.
if [[ "${CAJA2_DEMO:-si}" == "si" ]]; then
  psql -qc "insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'caja_2', true, now(), now() from public.gimnasios where es_demo on conflict (gimnasio_id, clave) do update set activa = true" "$URL"
else
  psql -qc "update public.funciones_nuevas_gimnasio set activa = false where clave = 'caja_2'" "$URL"
fi
echo "Llave caja_2 en los demo: ${CAJA2_DEMO:-si}."
# R5 (7/12): la recepción de los demo tiene Mensajes (como los gimnasios nuevos).
psql -qc "insert into public.config_mensajes (gimnasio_id, recepcion_ve) select id, true from public.gimnasios where es_demo on conflict (gimnasio_id) do update set recepcion_ve = true" "$URL"
# F8.1: con una base recién sembrada (5.000 socios) el planificador no tiene estadísticas hasta que autovacuum pasa (a los minutos): sin esto,
# las primeras pantallas medidas tardan segundos por un plan viejo y no por la app. En producción lo hace autovacuum solo.
psql -qc "analyze" "$URL" >/dev/null 2>&1 || true

# Simulador de MercadoPago: el pago online de punta a punta sin cuenta real.
parar mp
liberar_puerto "$PUERTO_MP"
node scripts/local/mp-simulado.mjs --puerto "$PUERTO_MP" > .local/mp.log 2>&1 &
echo $! > .local/mp.pid
esperar "http://127.0.0.1:$PUERTO_MP/" mp

parar app
liberar_puerto "$PUERTO_APP"
export NEXT_DIST_DIR=.next-dev
export NEXT_PUBLIC_SUPABASE_URL="http://127.0.0.1:$PUERTO_SUPABASE"
export NEXT_PUBLIC_DOMINIO_BASE=localhost
export NEXT_PUBLIC_DOMINIO_PLATAFORMA=localhost
export MP_API_URL="http://127.0.0.1:$PUERTO_MP"
export ENTRAR_CON_GOOGLE=1
export PERMITIR_SIN_AYUDA=1
if [[ "${APP_MODO:-dev}" == "produccion" ]]; then
  # Build de producción + next start: sin compilar cada ruta al abrirla ni crecer en memoria
  # (en dev la app se caía a mitad de las pantallas en Actions).
  if [[ ! -f "$NEXT_DIST_DIR/BUILD_ID" || "${REHACER_BUILD:-}" == "si" ]]; then
    npx next build > .local/build.log 2>&1 || { tail -n 60 .local/build.log; echo "✗ next build falló"; exit 1; }
  fi
  npx next start -p "$PUERTO_APP" > .local/app.log 2>&1 &
else
  NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--max-old-space-size=${MEMORIA_APP_MB:-4096}" npx next dev -p "$PUERTO_APP" > .local/app.log 2>&1 &
fi
echo $! > .local/app.pid
esperar "http://localhost:$PUERTO_APP/" app
echo "Listo: http://demo.localhost:$PUERTO_APP  ·  panel: /panel  ·  super admin: http://localhost:$PUERTO_APP/admin"
