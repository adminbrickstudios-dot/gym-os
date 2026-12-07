#!/usr/bin/env node
// Vuelta 1 · C1 · p50 y p95 en la base de las funciones que llaman las pantallas, con muchos gimnasios cargados.
//   node scripts/datos/cargar-gimnasios.mjs --url "$URL" --gimnasios 50 --socios 500 --historia 12      (primero)
//   node scripts/medir/funciones.mjs --url "$URL" [--vueltas 20] [--md salida.md] [--solo nombre,nombre]
// Toma las funciones que la app llama (rpc / lectura en src/), arma los parámetros con datos de un gimnasio de carga distinto en cada
// vuelta, y mide `explain analyze` como el rol que puede (dueño → recepción → socio → sin sesión), siempre dentro de una transacción que
// se revierte. Metas: la puerta p95 < 50 ms, cualquier otra < 150 ms. Solo contra una base local.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import pg from "pg";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const url = arg("url", process.env.DB_PRUEBAS_URL);
const VUELTAS = Number(arg("vueltas", "20"));
if (!url) { console.error("Falta --url o DB_PRUEBAS_URL"); process.exit(1); }
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url)) { console.error("Solo contra una base local."); process.exit(1); }

const PUERTA = new Set(["registrar_ingreso", "estado_acceso", "guia_entrada", "buscar_socios", "ultimas_entradas", "kiosco_entrar", "kiosco_estado", "kiosco_ultimo", "kiosco_qr", "leer_qr", "mi_qr", "entrar_por_qr_pared"]);

const archivos = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? archivos(join(d, e.name)) : /\.tsx?$/.test(e.name) && !e.name.includes(".test.") ? [join(d, e.name)] : []));
const llamadas = new Set(archivos("src").flatMap((f) => [...readFileSync(f, "utf8").matchAll(/(?:rpc|lectura|leer|rpcServicio|rpcPublica)(?:<[^()]*>)?\(\s*["']([a-z_0-9]+)["']/g)].map((m) => m[1])));

const db = new pg.Client({ connectionString: url });
await db.connect();
const q = async (s, p) => (await db.query(s, p)).rows;

// ── Un juego de datos por gimnasio de carga ──
const gimnasios = [];
for (const g of await q("select id, slug from public.gimnasios where slug like 'carga-%' order by slug limit $1", [VUELTAS])) {
  const equipo = Object.fromEntries((await q("select rol, usuario_id from public.equipo where gimnasio_id = $1 and usuario_id is not null", [g.id])).map((e) => [e.rol, e.usuario_id]));
  if (!equipo.dueno) continue;
  const [{ id: sede }] = await q("select id from public.sedes where gimnasio_id = $1 limit 1", [g.id]);
  const [socio] = await q("select id, numero, usuario_id, dni from public.socios where gimnasio_id = $1 and cubierto_hasta > now() + interval '3 days' order by numero limit 1", [g.id]);
  if (!socio.usuario_id) {
    const [{ id: u }] = await q("insert into auth.users (email, email_confirmed_at) values ($1, now()) on conflict do nothing returning id", [`carga-socio-${g.slug}@ejemplo.invalid`]);
    await q("update public.socios set usuario_id = $2 where id = $1", [socio.id, u]);
    socio.usuario_id = u;
  }
  if (!socio.dni) { socio.dni = String(30000000 + Number(g.slug.slice(6))); await q("update public.socios set dni = $2 where id = $1", [socio.id, socio.dni]); }
  await q("update public.configuracion_gimnasio set accesos_activos = array['recepcion','kiosco','qr_socio','qr_pared'] where gimnasio_id = $1", [g.id]).catch(() => {});
  const token = `carga-tablet-${g.slug}`;
  if (!(await q("select 1 from public.dispositivos where gimnasio_id = $1", [g.id])).length) {
    const [{ id: d }] = await q("insert into public.dispositivos (gimnasio_id, sede_id, nombre, tipo) values ($1, $2, 'Tablet', 'kiosco') returning id", [g.id, sede]);
    await q("insert into public.dispositivos_tokens (gimnasio_id, dispositivo_id, token_hash) values ($1, $2, $3)", [g.id, d, createHash("sha256").update(token).digest("hex")]);
  }
  const [clase] = await q("select id from public.clases where gimnasio_id = $1 and inicio > now() order by inicio limit 1", [g.id]);
  gimnasios.push({ ...g, equipo, sede, socio, token, clase: clase?.id });
}
if (!gimnasios.length) { console.error("No hay gimnasios de carga con historia."); process.exit(1); }
await q("analyze");

const VALORES = {
  p_gimnasio_id: (g) => g.id, p_socio_id: (g) => g.socio.id, p_sede_id: (g) => g.sede, p_clase_id: (g) => g.clase,
  p_clase_ids: (g) => [g.clase], p_token: (g) => g.token, p_texto: () => "soc", p_codigo: (g) => g.socio.dni, p_via_acceso: () => "recepcion", p_limite: () => 6,   // lo que pide la Entrada
};
const funciones = await q(`select p.proname as nombre, p.proargnames[1:p.pronargs] as args, p.pronargs - p.pronargdefaults as obligatorios
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any($1) order by 1`, [[...llamadas]]);
const solo = arg("solo")?.split(",");
const medidas = [], saltadas = [];
for (const f of funciones) {
  if (solo && !solo.includes(f.nombre)) continue;
  const args = f.args ?? [];
  const faltan = args.slice(0, f.obligatorios).filter((a) => !VALORES[a]);
  if (faltan.length) { saltadas.push(`${f.nombre} (pide ${faltan.join(", ")})`); continue; }
  // Obligatorios, más los que cambian la forma de la consulta.
  const usar = args.filter((a, i) => i < f.obligatorios || ["p_sede_id", "p_texto"].includes(a) || (f.nombre === "buscar_socios" && a === "p_limite") || (f.nombre === "registrar_ingreso" && a === "p_via_acceso"));
  const sql = `explain (analyze, format json) select * from public.${f.nombre}(${usar.map((a, i) => `${a} => $${i + 1}`).join(", ")})`;
  const roles = f.nombre.startsWith("kiosco") ? ["anon"] : ["dueno", "recepcion", "socio", "anon"];
  let rol = null, error = "";
  const tiempos = [];
  for (let v = -1; v < VUELTAS; v++) {
    const g = gimnasios[(v + 1) % gimnasios.length];
    let ok = false;
    for (const r of rol ? [rol] : roles) {
      await db.query("begin");
      try {
        if (r === "anon") await db.query("set local role anon");
        else {
          await db.query("set local role authenticated");
          await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: r === "socio" ? g.socio.usuario_id : g.equipo[r], role: "authenticated" })]);
        }
        await db.query("set local statement_timeout = '20s'");
        const { rows } = await db.query(sql, usar.map((a) => VALORES[a](g)));
        if (v >= 0) tiempos.push(rows[0]["QUERY PLAN"][0]["Execution Time"]);
        rol = r; ok = true;
      } catch (e) { error ||= e.message.split("\n")[0]; }
      finally { await db.query("rollback"); }
      if (ok) break;
    }
    if (!ok && v < 0) break;
  }
  if (!tiempos.length) { saltadas.push(`${f.nombre} (${error})`); continue; }
  tiempos.sort((a, b) => a - b);
  const p = (x) => tiempos[Math.min(tiempos.length - 1, Math.ceil(x * tiempos.length) - 1)];
  medidas.push({ nombre: f.nombre, rol, puerta: PUERTA.has(f.nombre), p50: p(0.5), p95: p(0.95) });
}
await db.end();

medidas.sort((a, b) => Number(b.puerta) - Number(a.puerta) || b.p95 - a.p95);
const topes = JSON.parse(readFileSync("scripts/medir/topes-funciones.json", "utf8"));
const meta = (m) => (m.puerta ? topes.puerta : topes.pantalla);
const techo = (m) => (m.puerta ? topes.puerta : topes.excepciones[m.nombre] ?? topes.pantalla);
const filas = medidas.map((m) => `| ${m.nombre}${m.puerta ? " (puerta)" : ""} | ${m.rol} | ${m.p50.toFixed(1)} | ${m.p95.toFixed(1)} | ${m.p95 <= meta(m) ? "ok" : `PASA de ${meta(m)}`} |`);
const salida = [`${medidas.length} funciones · ${VUELTAS} vueltas, cada una en un gimnasio distinto (ms en la base)`, "", "| función | rol | p50 | p95 | |", "|---|---|---:|---:|---|", ...filas,
  "", `Pasan de la meta: ${medidas.filter((m) => m.p95 > meta(m)).map((m) => m.nombre).join(", ") || "ninguna"}`, "", `Sin medir (${saltadas.length}): ${saltadas.join("; ")}`].join("\n");
console.log(salida);
if (arg("md")) writeFileSync(arg("md"), salida + "\n");
// Nunca más lento que hoy: falla si una pasa su techo (scripts/medir/topes-funciones.json).
const pasadas = medidas.filter((m) => m.p95 > techo(m));
if (pasadas.length) { console.error(`Pasan su techo: ${pasadas.map((m) => `${m.nombre} ${m.p95.toFixed(0)} > ${techo(m)}`).join(", ")}`); process.exitCode = 1; }
