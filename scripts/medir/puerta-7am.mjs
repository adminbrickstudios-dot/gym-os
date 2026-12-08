#!/usr/bin/env node
// Vuelta 1 · C4 · Las 7 de la mañana: 30 gimnasios abriendo la puerta a la vez, con conexiones reales en paralelo. Solo base local.
//   node scripts/medir/puerta-7am.mjs --url "$URL" [--gimnasios 30] [--socios 25] [--conexiones 40]
// (Base cargada con cargar-gimnasios.mjs --historia y ya medida con funciones.mjs, que deja la tablet de cada gimnasio.)
// Comprueba: 1) la cuenta del acceso (calcular_acceso en un momento fijo) da lo mismo con carga que de a uno; 2) cada llegada se anota
// (recepción o tablet) sin errores ni esperas trabadas; 3) el doble toque simultáneo del mismo socio deja UNA sola entrada.
import pg from "pg";
import { createHash } from "node:crypto";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const url = arg("url", process.env.DB_PRUEBAS_URL);
const GIM = Number(arg("gimnasios", "30")), POR = Number(arg("socios", "25")), CONEXIONES = Number(arg("conexiones", "40"));
if (!url || !/@(localhost|127\.0\.0\.1)[:/]/.test(url)) { console.error("Solo contra una base local (--url)."); process.exit(1); }

const pool = new pg.Pool({ connectionString: url, max: CONEXIONES });
const q = async (s, p) => (await pool.query(s, p)).rows;
const momento = (await q("select now() as t"))[0].t;
const gimnasios = await q(`select g.id, g.slug, s.id as sede, e.usuario_id as recepcion from public.gimnasios g
  join public.sedes s on s.gimnasio_id = g.id join public.equipo e on e.gimnasio_id = g.id and e.rol = 'recepcion'
  where g.slug like 'carga-%' order by g.slug limit $1`, [GIM]);
if (gimnasios.length < GIM) { console.error(`Hay ${gimnasios.length} gimnasios de carga con historia.`); process.exit(1); }
for (const g of gimnasios) {
  // La tablet de la puerta de cada gimnasio (la misma que deja funciones.mjs).
  const hash = createHash("sha256").update(`carga-tablet-${g.slug}`).digest("hex");
  await q("update public.configuracion_gimnasio set accesos_activos = array['recepcion','kiosco','qr_socio','qr_pared'] where gimnasio_id = $1", [g.id]);
  if (!(await q("select 1 from public.dispositivos_tokens where token_hash = $1", [hash])).length) {
    const [{ id }] = await q("insert into public.dispositivos (gimnasio_id, sede_id, nombre, tipo) values ($1, $2, 'Tablet', 'kiosco') returning id", [g.id, g.sede]);
    await q("insert into public.dispositivos_tokens (gimnasio_id, dispositivo_id, token_hash) values ($1, $2, $3)", [g.id, id, hash]);
  }
  // Gente que todavía no entró hoy (si no, la puerta contesta "ya entraste" y no anota). Correrlo de nuevo antes del minuto choca con el freno de la tablet.
  g.socios = await q(`select s.id, s.dni, s.numero from public.socios s where s.gimnasio_id = $1 and s.cubierto_hasta > now() + interval '2 days'
    and not exists (select 1 from public.ingresos i where i.socio_id = s.id and i.momento >= privado.medianoche((now() at time zone 'America/Argentina/Buenos_Aires')::date, 'America/Argentina/Buenos_Aires')) order by random() limit $2`, [g.id, POR]);
  for (const s of g.socios) if (!s.dni) { s.dni = String(40000000 + Number(g.slug.slice(6)) * 1000 + s.numero); await q("update public.socios set dni = $2 where id = $1", [s.id, s.dni]); }
}
// El freno de la tablet cuenta los intentos del último minuto: si se acaba de correr, se espera a que pasen.
while ((await q("select 1 from public.ingresos where dispositivo_id is not null and momento > now() - interval '1 minute' limit 1")).length) await new Promise((r) => setTimeout(r, 2000));
const acceso = (g, s) => q("select (privado.calcular_acceso($1, $2, $3))::text as v", [s.id, momento, g.sede]).then((r) => r[0].v);
const esperado = new Map();
for (const g of gimnasios) for (const s of g.socios) esperado.set(s.id, await acceso(g, s));

async function como(rol, usuario, fn) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`set local role ${rol}`);
    if (usuario) await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: usuario, role: "authenticated" })]);
    await c.query("set local statement_timeout = '10s'");
    const r = await fn(c);
    await c.query("commit");
    return r;
  } catch (e) { await c.query("rollback"); throw e; } finally { c.release(); }
}

const tiempos = [], errores = [], distintos = [];
const medir = async (nombre, fn) => {
  const t = performance.now();
  try { return await fn(); } catch (e) { errores.push(`${nombre}: ${e.message.split("\n")[0]}`); }
  finally { tiempos.push({ nombre, ms: performance.now() - t }); }
};
const desde = (await q("select clock_timestamp() as t"))[0].t;
const t0 = performance.now();
await Promise.all(gimnasios.map(async (g) => {
  // La puerta de cada gimnasio atiende de a uno; los 30 gimnasios, todos a la vez. Pares: recepción. Impares: tablet.
  for (const [n, s] of g.socios.entries()) {
    const v = await medir("cuenta del acceso", () => acceso(g, s));
    if (v !== esperado.get(s.id)) distintos.push(s.id);
    if (n % 2 === 0) {
      await medir("recepción: guía", () => como("authenticated", g.recepcion, (c) => c.query("select public.guia_entrada($1, $2)", [s.id, g.sede])));
      const anotar = () => como("authenticated", g.recepcion, (c) => c.query("select public.registrar_ingreso($1, $2, 'recepcion')", [s.id, g.sede]));
      // El primero de cada puerta: doble toque, las dos llamadas a la vez.
      await Promise.all((n === 0 ? [anotar, anotar] : [anotar]).map((f) => medir("recepción: anotar", f)));
    } else {
      await medir("tablet: entrar con DNI", () => como("anon", null, (c) => c.query("select public.kiosco_entrar($1, $2)", [`carga-tablet-${g.slug}`, s.dni])));
    }
  }
}));
const total = (performance.now() - t0) / 1000;

const ids = gimnasios.flatMap((g) => g.socios.map((s) => s.id));
const entradas = await q(`select socio_id, count(*)::int as n from public.ingresos where socio_id = any($1) and creado_en >= $2 and resultado <> 'rechazado' group by 1`, [ids, desde]);
const dobles = entradas.filter((x) => x.n > 1).length, sin = ids.length - entradas.length;
const pct = (v, x) => v[Math.min(v.length - 1, Math.ceil(x * v.length) - 1)];
console.log(`${GIM} gimnasios a la vez, ${ids.length} llegadas, ${CONEXIONES} conexiones: ${total.toFixed(1)} s (${Math.round(tiempos.length / total)} pedidos/s)`);
console.log("| pedido | n | p50 ms | p95 ms | máx ms |\n|---|---:|---:|---:|---:|");
for (const nombre of [...new Set(tiempos.map((t) => t.nombre))]) {
  const v = tiempos.filter((t) => t.nombre === nombre).map((t) => t.ms).sort((a, b) => a - b);
  console.log(`| ${nombre} | ${v.length} | ${pct(v, 0.5).toFixed(0)} | ${pct(v, 0.95).toFixed(0)} | ${v.at(-1).toFixed(0)} |`);
}
console.log(`errores: ${errores.length}${errores.length ? ` (${[...new Set(errores)].slice(0, 5).join(" · ")})` : ""} · cuenta distinta: ${distintos.length} · entradas dobles: ${dobles} · llegadas sin anotar: ${sin}`);
await pool.end();
process.exitCode = errores.length || distintos.length || dobles || sin ? 1 : 0;
