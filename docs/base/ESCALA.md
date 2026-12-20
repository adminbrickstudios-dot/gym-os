# Escala: lo que hay hecho, lo que falta y cómo se prueba (F9.4, F9.5, F9.6)

Pensado para miles de gimnasios. Cada punto dice **qué está en el código**, **qué hace falta de Mateo** y **cómo se prueba**.

## ESC-01 · Conexiones y región

- **La app no abre conexiones directas a Postgres.** Todo va por la API de Supabase (HTTP, PostgREST), que ya agrupa las conexiones con su propio pooler. Las funciones de Vercel no se quedan con conexiones abiertas: no hay nada que agotar mientras sea así.
- **Cuando haga falta una conexión directa** (scripts, un job, una herramienta de reportes): usar el **pooler de transacciones** de Supabase (Project Settings → Database → Connection pooling → "Transaction", puerto **6543**, host `…pooler.supabase.com`), nunca `db.<ref>.supabase.co:5432` (límite chico de conexiones). Las migraciones sí van por la conexión directa o de sesión (puerto 5432/`pooler` modo sesión), porque usan `begin` y `set`.
  - Con el pooler de transacciones no se puede usar `set` de sesión, `listen`, ni sentencias preparadas con nombre. Los scripts de `scripts/medir/` (`carga.mjs`, `explain.mjs`) usan `set local` dentro de una transacción: sirven igual.
- **Variable:** `SUPABASE_DB_URL` (opcional). Si se carga y no pasa por el pooler, "Estado de la plataforma" avisa en amarillo (`src/lib/admin/entorno.ts`).
- **Región:** `vercel.json` ya fija `"regions": ["gru1"]` (São Paulo) y el proyecto de Supabase tiene que estar en São Paulo (`sa-east-1`). El Estado de la plataforma avisa si `VERCEL_REGION` no es `gru1`.
- ⛔ **Lo que tiene que hacer Mateo:** confirmar en Supabase que el proyecto está en São Paulo (Project Settings → General → Region). Yo no puedo ver ese dato desde acá.

### Región, plan y copias (Vuelta 1 · C5, 7/12)

- **Región confirmada por Mateo (7/12):** Supabase en `sa-east-1` (São Paulo), Vercel en `gru1`. La región está bien; el ⛔ de arriba queda resuelto.
- **Viaje a la base medido el 7/12** (`https://pasegym.com/api/salud`, 12 pedidos seguidos, commit `975934e`): 27, 33, 27, 41, 50, 52, 57, 93, 96, 142, 145 ms y un primero en frío de 1.030 ms (el pedido entero tardó 14,5 s). Mediana ~50 ms (el 2/12 se había visto 186 ms). Con la misma región, ~25–50 ms es lo esperable; los picos de 100–150 ms no son distancia.
- **El proyecto está en plan FREE, compute NANO** (dato de Mateo: RAM 61 %, 11 de 60 conexiones). Qué implica para las mediciones: los tiempos de la base local (esta compu) son un piso, no lo que va a dar Supabase; en NANO la CPU es compartida y chica y la memoria no alcanza para tener muchos gimnasios en caché. Lo que importa de C1 es la forma (qué crece con los gimnasios y qué no) y los índices.
- 🔴 **No hay ninguna copia de la base.** El panel de Supabase dice "No backups" (FREE no tiene) y el workflow **Copias** falla todos los días en "Faltan secretos" (run 47668730723 del 6/12, y todos los anteriores): falta `COPIA_CLAVE` en los secretos de Actions. Pasos en `COPIAS.md`.

## ESC-02 · Páginas públicas en caché y sin auth en el proxy

- **Sin auth en el proxy ya está hecho:** `src/proxy.ts` solo llama a `getClaims()` en `/panel`, `/app`, `/admin` y `/ingresar`; la landing, `/hacete-socio`, `/g/<slug>`, `/gimnasio-no-encontrado`, la web pública y los webhooks pasan sin tocar la autenticación. La resolución de gimnasio por dirección se recuerda 60 s (`memoriaCorta`).
- **Datos de la landing en caché:** `traerLanding` y `traerMedicion` usan `unstable_cache` con etiqueta y se invalidan al editar (`revalidateTag`).
- **Lo que falta para que el HTML también salga de la caché de la red de Vercel** (es del principal: `src/proxy.ts` y las rutas públicas). Ver el pedido exacto en `PREGUNTAS.md` § "Pedido al principal (ESC-02)".

## ESC-03 · Consultas, RLS y asesores

- **EXPLAIN de lo que se usa seguido:** ya existe `scripts/medir/explain.mjs` (corre cada función de pantalla como su rol, con `explain analyze`, presupuesto 300 ms y `pendientes_panel` 50 ms) y el workflow `medir-escala.yml` lo corre con 3.000 socios y 200 gimnasios. El workflow `carga.yml` lo vuelve a correr con 1.000 gimnasios.
- **RLS con `(select auth.uid())`:** la migración `20261109020700` reescribe, partiendo de `pg_policies` (las políticas vigentes, no de una copia), las que llamaban `auth.uid()` pelado. La verificación de la propia migración y la prueba `escala-limites-monitoreo.test.mjs` fallan si queda alguna. Las demás políticas ya usaban `in (select privado.mis_gimnasios(...))`, que Postgres evalúa una sola vez.
- **Índices:** la misma migración agrega los de las claves foráneas calientes que no tenían ninguno que arrancara por esa columna (turnos de caja, ítems de cobertura, profes). El resto de las "faltantes" del asesor están cubiertas por índices de otra forma (por ejemplo `socio_id` suelto): no se duplican.
- ⛔ **Asesores de Supabase (seguridad y rendimiento):** no los puedo leer (el Supabase conectado acá ve otros proyectos). Mateo: Project → Advisors → Security y Performance, copiar los avisos a `PREGUNTAS.md`. Los que esperamos: "RLS enabled, no policy" en las tablas cerradas a propósito (info), "unindexed foreign keys" (ver arriba) y "auth RLS initplan" (resuelto).

## ESC-04 · Prueba de carga (F9.5)

- `scripts/medir/carga.mjs` + `.github/workflows/carga.yml`: 1.000 gimnasios y 500 usuarios virtuales a la vez (pool de 50 conexiones, como el pooler), p50 / p95 / p99 por pantalla, errores y pedidos por segundo; con la opción `con_web`, 500 visitantes más a la web pública. **Solo corre contra una base local o la del runner: se niega contra cualquier otro host.**
- Se dispara a mano (Actions → Carga → Run workflow) o con `[carga]` en el mensaje de un push. El resultado queda en el resumen de la corrida y como artefacto. Hace dos pasadas: **realista** (cada usuario mira cada pantalla de 3 a 10 s; entran en 20 s; los primeros 15 s van aparte) y de **estrés** (una pantalla nueva cada 0,2 a 0,8 s por usuario).

### Resultados (Actions, rama `carril/f9`, 11/11, runner ubuntu de 4 vCPU con Postgres 16 en el mismo equipo, 1.002 gimnasios, 500 usuarios, pool de 50 conexiones, 60 s)

| Corrida | Pasada | Resultado |
|---|---|---|
| 43131205909 | Realista | **0 errores, 49 pedidos/s. p95 entre 2 y 8 ms en las cinco pantallas** (pendientes, inicio, buscar socios, últimas entradas, vencen hoy); p99 entre 2 y 10 ms; máximo 25 ms. El arranque en frío (primeros 15 s) tampoco pasa de 9 ms de p95 |
| 43131205909 | Estrés | **0 errores, 561 pedidos/s** (el techo de ese equipo: la base y el generador de carga comparten 4 núcleos). Con 500 usuarios que piden una pantalla nueva cada medio segundo (unos 1.000 pedidos/s queridos) se forma cola en el pool: p50 283 a 384 ms, p95 401 a 560 ms, p99 466 a 670 ms. Pasa de los 300 ms de presupuesto, y es esperable: es más del doble de lo que el equipo atiende |
| 43129868397 | Realista sin rampa (primera versión del script) | p95 de 660 a 890 ms con p50 de 6 a 9 ms: todo era el golpe de los 500 usuarios entrando en 2 s sobre pool y planes en frío. Por eso la pasada realista entra en 20 s y separa el arranque |

**Qué dice:** con el uso de un gimnasio real (una pantalla cada varios segundos), 500 dueños o recepcionistas a la vez y 1.000 gimnasios cargados no se notan: la base responde en milisegundos y no hay un solo error. El límite que se vio es de capacidad bruta (unos 560 pedidos/s de estas cinco pantallas en 4 núcleos): pasarse de ahí se ve como cola, no como errores. Supabase corre en otra máquina con su propio pooler, así que el techo real se mide ahí, no acá. **Nada para arreglar en las funciones**; lo que sí se arregló fue la prueba (la carpeta `.local` no existía y no se guardaba el resultado; el explain no tenía dueño del demo).
**EXPLAIN con 1.002 gimnasios en la base** (corrida 43131799526, gimnasio demo con 519 socios, 30 funciones de pantalla como su rol): **todas dentro del presupuesto** (300 ms; `pendientes_panel` 50 ms). Las más pesadas: `exportar_socios` 73 ms, `tablero_retencion` 54 ms, `retencion` y `retencion_resumen` 44 ms, `vencen_pestanas` 40 ms, `numeros_inicio` 33 ms; `pendientes_panel` 16 ms. Ninguna se acerca al presupuesto.
**Lo que sí falló, y se arregló (migración 20261111193100):** al mirar con 1.002 gimnasios en una base local la lista del super admin (`admin_lista_gimnasios`) tardaba **3,8 s** y la salud (`admin_salud_v2`) **1,2 s**. Causa de la lista: "entradas de hoy" comparaba el día local de cada ingreso de toda la plataforma (1,65 s solo eso); ahora usa el rango [medianoche, medianoche + 1 día) del gimnasio, que entra por el índice. Causa de la salud: armaba el resultado pegando un jsonb por gimnasio (cuadrático); ahora arma el objeto una sola vez. Resultado idéntico (mismo md5 de la salida antes y después, con 1.002 gimnasios) y ahora **0,2 s la lista y 0,22 s la salud**. Prueba: `f9-admin-escala.test.mjs`. La lista sigue devolviendo todos los gimnasios en un solo pedido (200 KB con 1.000): paginarla es un cambio de pantalla del super admin (`/admin/gimnasios`, ya anotado en el estado del dueño y super admin).
**Lo que no se midió:** la web pública con 500 visitantes (opción `con_web`), el pool de Supabase real, ni más de 60 s sostenidos.

## ESC-05 · Tablas que crecen

- **Siempre paginadas:** el registro de BRIK por cursor (`admin_registro_brik(limite, antes)`, páginas de 50, tope 200); los errores y las listas de socios ya van con límite. Regla: ninguna función devuelve "todo" de una tabla que crece.
- **Listas para partirse por mes:** `ingresos`, `registro_brik` y `errores_app` ya se consultan siempre por rango de fechas y tienen índice por fecha (y por gimnasio + fecha). `admin_tamano_tablas()` muestra filas y megas y marca "conviene partirla" al pasar 5 millones de filas o 2 GB (se ve en `/admin` y alimenta una alerta).
- **Procedimiento para partir una tabla** (cuando la marque): 1) crear `<tabla>_nueva` `partition by range (momento)` con las mismas columnas; 2) crear las particiones de los últimos meses y de los próximos 3; 3) en una ventana corta, `insert … select` por tandas, renombrar y recrear las claves foráneas; 4) un job mensual (o la función de alta del mes) crea la partición siguiente. La clave primaria tiene que incluir la columna de partición. No se hace antes de que haga falta: con una tabla chica solo suma complejidad.

### Cuánto se guarda cada cosa (Vuelta 1 · C3, 7/12) — PROPUESTA, no se borra nada hasta que Mateo diga

**Nunca se toca (son los hechos):** pagos, ventas, coberturas, ingresos, consumos, congelamientos, suspensiones, turnos y movimientos de caja, reservas, asistencias, socios, documentos firmados, `registro_brik` (quién hizo qué en nombre de quién).

**Ya se limpia solo (24 h):** `pedidos_codigo`, `intentos_ingreso_fallidos`, `envios_publicos`.

| Tabla | Qué es | Propuesta |
|---|---|---|
| `errores_app` | errores de pantalla | 90 días |
| `envios_push` | cada notificación mandada | 90 días |
| `avisos_leidos`, `avisos_clase`, `avisos_socio` | avisos ya vistos o ya vencidos | 6 meses |
| `avisos_enviados` | qué mensaje se le mandó a quién | 13 meses (para no repetir el del año anterior) |
| `eventos_webhook` | avisos de MercadoPago ya procesados | 13 meses; la idempotencia por ID externo tiene que seguir cubriendo cualquier reintento |
| `privado.intentos_pin` | intentos de PIN | 30 días |
| Fotos de comprobantes | prueba de un pago | no se borran |

**Fotos:** todo lo que se sube se achica antes: socios a 480×480 (JPG, 30–60 KB); mensajes, productos, remitos y logos a 800 px WebP; y desde la Vuelta 1 los comprobantes a WebP por debajo de 200 KB (`comprobanteLiviano`; los PDF van como vienen).

## ESC-06 · Monitoreo propio

- **Errores:** tabla `errores_app` (los registran los paneles desde la pantalla de error) y su lectura por pantalla y por gimnasio en `/admin`.
- **¿Responde?:** `GET /api/salud` (pública, sin datos: app y base con tiempos, 200 o 503) y el workflow `chequeo-salud.yml`, que la consulta cada 15 minutos y falla (GitHub avisa por mail) si no responde 3 veces seguidas o tarda más de 3 s. **Se activa cargando la variable `SALUD_URL` en GitHub** (Settings → Secrets and variables → Actions → Variables).
- **Alertas:** `admin_alertas()` (errores de la última hora, avisos de MercadoPago fallidos, abonos vencidos, gimnasios cerca del límite, tablas grandes), visible en `/admin`.
- ⛔ **Sentry:** queda para cuando Mateo cree la cuenta y cargue `SENTRY_DSN`. Mientras tanto, lo de arriba.

## ESC-08 · Límites por plan

- `plataforma_planes.max_socios` y `max_sedes` (vacío = sin límite), editables en `/admin` ("Límites por plan"). `admin_limites_gimnasios()` calcula por gimnasio: ok, **cerca** (desde el 90 %), **pasado**. Se muestra "se acerca al límite" en el super admin y entra a las alertas.
- **No se hace cumplir** (no bloquea altas): bloquear socios nuevos al llegar al límite cambia quién puede hacer qué y cuánto se cobra, y es decisión de Mateo. Si lo quiere, es un trigger sobre `socios` y `sedes` que consulte este mismo cálculo.

## ESC-09 · 10 gimnasios de carga durante 30 minutos (etapa 15, C18)

Local (Postgres 16 en WSL, no Supabase): 10 gimnasios nuevos con 300 socios y 6 meses de historia cada uno (la base quedó con 36 gimnasios, 3.543 socios, 153.430 ingresos). 10 usuarios simultáneos sobre 10 conexiones, 1.800 s, 19,3 pedidos por segundo, **0 errores**.

| Pantalla | Pedidos | p50 ms | p95 ms | p99 ms | Máx ms |
|---|---:|---:|---:|---:|---:|
| pendientes_panel | 6.831 | 8 | 19 | 41 | 539 |
| panel_inicio | 6.928 | 17 | 33 | 56 | 412 |
| buscar_socios | 6.888 | 35 | 69 | 132 | 730 |
| ultimas_entradas | 7.077 | 10 | 19 | 32 | 328 |
| vencen_hoy | 6.980 | 16 | 32 | 57 | 303 |

Todos los p95 quedan muy por debajo del presupuesto de 300 ms. Es la base sola, sin la red ni la app de Vercel: no reemplaza una medición contra producción.
