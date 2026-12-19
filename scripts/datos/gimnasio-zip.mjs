#!/usr/bin/env node
// Etapa 15 · C18 · Exportar un gimnasio a .zip (el mismo que baja el principal en Super-admin) e IMPORTARLO como gimnasio nuevo. SOLO bases locales / de prueba.
//
//   node scripts/datos/gimnasio-zip.mjs exportar --url postgres://localhost/... --slug demo --salida gimnasio.zip
//   node scripts/datos/gimnasio-zip.mjs importar --url postgres://localhost/... --zip gimnasio.zip --nombre "Copia de prueba" [--slug copia-prueba]
//   node scripts/datos/gimnasio-zip.mjs probar   --url postgres://localhost/... --slug demo     (exporta, importa como nuevo y compara los conteos)
//
// Se importan: socios (con su número, DNI, contacto, alta y baja), planes (con una regla simple: la membresía queda de 1 mes con renovación continua; las reglas finas
// no viajan en el zip) e ingresos (atados al socio por su número). NO se importan los pagos: el zip los trae sin socio ni venta, y un pago sin dueño falsearía la caja.
// El gimnasio importado queda marcado como demo (es_demo) para que ningún proceso lo trate como un club real.
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const modo = process.argv[2];
const url = arg("url", process.env.DB_PRUEBAS_URL);
if (!url) { console.error("Falta --url o DB_PRUEBAS_URL"); process.exit(1); }
{
  let host = ""; try { host = new URL(url).hostname || new URL(url).searchParams.get("host") || ""; } catch { host = ""; }
  if (!["localhost", "127.0.0.1", "[::1]", "::1"].includes(host) && !host.startsWith("/")) { console.error("Esto corre solo contra una base local o de prueba."); process.exit(1); }
}

// ── zip "stored" (sin compresión), el mismo formato que arma src/lib/admin/zip.ts ──
const TABLA = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (d) => { let c = 0xffffffff; for (const b of d) c = TABLA[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function armarZip(archivos) {
  const partes = [], central = []; let desp = 0;
  for (const a of archivos) {
    const nombre = Buffer.from(a.nombre), crc = crc32(a.contenido);
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(0x0800, 6); l.writeUInt32LE(crc, 14); l.writeUInt32LE(a.contenido.length, 18); l.writeUInt32LE(a.contenido.length, 22); l.writeUInt16LE(nombre.length, 26);
    partes.push(l, nombre, a.contenido);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt32LE(crc, 16); c.writeUInt32LE(a.contenido.length, 20); c.writeUInt32LE(a.contenido.length, 24); c.writeUInt16LE(nombre.length, 28); c.writeUInt32LE(desp, 42);
    central.push(c, nombre); desp += 30 + nombre.length + a.contenido.length;
  }
  const tam = central.reduce((s, p) => s + p.length, 0);
  const fin = Buffer.alloc(22); fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(archivos.length, 8); fin.writeUInt16LE(archivos.length, 10); fin.writeUInt32LE(tam, 12); fin.writeUInt32LE(desp, 16);
  return Buffer.concat([...partes, ...central, fin]);
}
function leerZip(buf) {
  const fin = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (fin < 0) throw new Error("No es un zip");
  const n = buf.readUInt16LE(fin + 10); let o = buf.readUInt32LE(fin + 16); const salida = {};
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(o) !== 0x02014b50) throw new Error("Zip dañado");
    const metodo = buf.readUInt16LE(o + 10), tam = buf.readUInt32LE(o + 24), nl = buf.readUInt16LE(o + 28), el = buf.readUInt16LE(o + 30), cl = buf.readUInt16LE(o + 32), ini = buf.readUInt32LE(o + 42);
    if (metodo !== 0) throw new Error("Solo se leen zips sin compresión (los que arma Pase)");
    const nombre = buf.subarray(o + 46, o + 46 + nl).toString("utf8");
    const dl = buf.readUInt16LE(ini + 26), el2 = buf.readUInt16LE(ini + 28);
    const datos = buf.subarray(ini + 30 + dl + el2, ini + 30 + dl + el2 + tam);
    if (crc32(datos) !== buf.readUInt32LE(o + 16)) throw new Error(`El archivo ${nombre} del zip está dañado (no coincide la suma de control)`);
    salida[nombre] = datos.toString("utf8"); o += 46 + nl + el + cl;
  }
  return salida;
}
// ── CSV ──
const celda = (v) => { let s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); if (/^[=+\-@]/.test(s)) s = `'${s}`; return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const aCsv = (filas) => filas.length === 0 ? "\uFEFF\r\n" : "\uFEFF" + [Object.keys(filas[0]).join(","), ...filas.map((f) => Object.keys(filas[0]).map((c) => celda(f[c])).join(","))].join("\r\n") + "\r\n";
function deCsv(texto) {
  texto = texto.replace(/^\uFEFF/, ""); const filas = []; let fila = [], campo = "", q = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (q) { if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else q = false; } else campo += c; }
    else if (c === '"') q = true; else if (c === ",") { fila.push(campo); campo = ""; } else if (c === "\n") { fila.push(campo.replace(/\r$/, "")); filas.push(fila); fila = []; campo = ""; } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo.replace(/\r$/, "")); filas.push(fila); }
  const [cab, ...resto] = filas.filter((f) => !(f.length === 1 && f[0] === ""));
  // El export antepone un apóstrofo a lo que empieza con = + - @ (para que Excel no lo tome por fórmula): al importar se saca.
  return (cab ? resto.map((f) => Object.fromEntries(cab.map((c, i) => [c, f[i] === "" || f[i] === undefined ? null : (/^'[=+\-@]/.test(f[i]) ? f[i].slice(1) : f[i])]))) : []);
}
const sinApostrofo = (v) => (typeof v === "string" && /^'[=+\-@]/.test(v) ? v.slice(1) : v);

const db = new pg.Client({ connectionString: url }); await db.connect();

async function exportar(slug) {
  const { rows: [g] } = await db.query("select id from public.gimnasios where slug = $1", [slug]);
  if (!g) throw new Error(`No existe el gimnasio ${slug}`);
  const { rows: [p] } = await db.query("select usuario_id from public.administradores_plataforma where rol = 'principal' limit 1");
  if (!p) throw new Error("No hay un administrador principal en esta base (es lo que pide el export real)");
  // Se llama a la MISMA función que usa Super-admin, como el principal: lo que se exporta es lo que exporta el producto.
  await db.query("begin"); await db.query("set local role authenticated");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: p.usuario_id, role: "authenticated" })]);
  const { rows: [{ r }] } = await db.query("select public.admin_exportar_gimnasio($1) r", [g.id]);
  await db.query("rollback");
  return armarZip(Object.entries(r).map(([nombre, filas]) => ({ nombre: `${nombre}.csv`, contenido: Buffer.from(aCsv(filas)) })));
}

async function importar(buf, nombre, slugPedido) {
  const arch = leerZip(buf);
  for (const k of ["socios.csv", "planes.csv", "ingresos.csv", "pagos.csv"]) if (!(k in arch)) throw new Error(`Al zip le falta ${k}`);
  const socios = deCsv(arch["socios.csv"]), planes = deCsv(arch["planes.csv"]), ingresos = deCsv(arch["ingresos.csv"]), pagos = deCsv(arch["pagos.csv"]);
  const slug = slugPedido || `importado-${Date.now().toString(36)}`;
  await db.query("begin");
  try {
    const { rows: [{ id: g }] } = await db.query("insert into public.gimnasios (slug, nombre, es_demo) values ($1, $2, true) returning id", [slug, nombre]);   // con sus disparadores: crea su sede y su configuración
    const { rows: [{ id: sede }] } = await db.query("select id from public.sedes where gimnasio_id = $1", [g]);
    await db.query("set local session_replication_role = replica");   // desde acá, carga masiva (los ingresos del pasado no pasan por las reglas de hoy)
    for (const [i, pl] of planes.entries()) {
      const mem = pl.tipo === "membresia";
      await db.query("insert into public.planes (gimnasio_id, tipo, nombre, activo, orden, duracion_meses, renovacion, cantidad_clases, consume_en) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
        [g, pl.tipo, pl.nombre, pl.activo === "true", i, mem ? 1 : null, mem ? "continua" : null, pl.tipo === "pack" ? 1 : null, pl.tipo === "pack" ? "asistencia" : null]);
    }
    const idPorNumero = new Map();
    for (const s of socios) {
      const { rows: [{ id }] } = await db.query(
        `insert into public.socios (gimnasio_id, numero, nombre, apellido, dni, telefono, email, fecha_nacimiento, creado_en, dado_de_baja_en, motivo_baja, origen) values ($1,$2,$3,$4,$5,$6,$7,$8,coalesce($9::timestamptz, now()),$10,case when $10::timestamptz is null then null else 'otro' end,'importacion') returning id`,
        [g, Number(s.numero), s.nombre, s.apellido ?? "", s.dni, s.telefono, sinApostrofo(s.email), s.fecha_nacimiento, s.alta, s.baja]);
      idPorNumero.set(String(s.numero), id);
    }
    let ing = 0;
    for (const i of ingresos) {
      const sid = i.socio_numero == null ? null : idPorNumero.get(String(i.socio_numero));
      if (!sid) continue;
      await db.query(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, via_habilitante, color, motivo, texto, anulado_en, anulado_motivo)
        values ($1,$2,$3,$4,'recepcion',$5,'membresia',$6,'importado','Importado',$7,$8)`, [g, sede, sid, i.momento, i.resultado, i.color, i.anulado, i.anulado ? "importado anulado" : null]);
      ing++;
    }
    await db.query("commit");
    return { id: g, slug, socios: socios.length, planes: planes.length, ingresos: ing, ingresos_sin_socio: ingresos.length - ing, pagos_no_importados: pagos.length };
  } catch (e) { await db.query("rollback"); throw e; }
}

const cuenta = async (id) => { const o = {}; for (const t of ["socios", "planes", "ingresos"]) o[t] = (await db.query(`select count(*)::int n from public.${t} where gimnasio_id = $1`, [id])).rows[0].n; return o; };
try {
  if (modo === "exportar") { const z = await exportar(arg("slug", "demo")); writeFileSync(arg("salida", "gimnasio.zip"), z); console.log(`Exportado: ${z.length} bytes`); }
  else if (modo === "importar") { console.log(JSON.stringify(await importar(readFileSync(arg("zip")), arg("nombre", "Gimnasio importado"), arg("slug")))); }
  else if (modo === "probar") {
    const slug = arg("slug", "demo");
    const { rows: [orig] } = await db.query("select id from public.gimnasios where slug = $1", [slug]);
    const antes = await cuenta(orig.id);
    const r = await importar(await exportar(slug), `Copia de ${slug}`, `copia-${slug}-${Date.now().toString(36)}`);
    const despues = await cuenta(r.id);
    console.log("original :", JSON.stringify(antes)); console.log("importado:", JSON.stringify(despues), `· pagos no importados: ${r.pagos_no_importados}`);
    const iguales = antes.socios === despues.socios && antes.planes === despues.planes && antes.ingresos === despues.ingresos;
    // Un socio de punta a punta: mismos datos en el original y en la copia.
    const { rows: m } = await db.query(`select o.numero, o.nombre = c.nombre and o.apellido = c.apellido and o.dni is not distinct from c.dni and o.telefono is not distinct from c.telefono and coalesce(o.email, '') = coalesce(c.email, '') ok
      from public.socios o join public.socios c on c.numero = o.numero and c.gimnasio_id = $2 where o.gimnasio_id = $1`, [orig.id, r.id]);
    const malos = m.filter((x) => !x.ok).length;
    console.log(`socios comparados uno a uno: ${m.length}, con diferencias: ${malos}`);
    const otro = (await db.query("select count(*)::int n from public.socios where gimnasio_id <> $1 and gimnasio_id <> $2 and numero is not null and dni = any (select dni from public.socios where gimnasio_id = $2 and dni is not null) and gimnasio_id = $1", [orig.id, r.id])).rows[0].n;
    if (!iguales || malos || m.length !== antes.socios) { console.error("✗ la copia importada NO coincide"); process.exitCode = 1; } else console.log(`✓ el gimnasio importado coincide (${despues.socios} socios, ${despues.planes} planes, ${despues.ingresos} ingresos)`);
    void otro;
    if (!process.argv.includes("--dejar")) { await db.query("begin"); await db.query("set local session_replication_role = replica"); for (const t of ["ingresos", "socios", "planes"]) await db.query(`delete from public.${t} where gimnasio_id = $1`, [r.id]); await db.query("delete from public.sedes where gimnasio_id = $1", [r.id]); await db.query("delete from public.gimnasios where id = $1", [r.id]); await db.query("commit"); console.log("(el gimnasio importado de prueba se borró)"); }
  } else { console.error("Modo: exportar | importar | probar"); process.exitCode = 1; }
} catch (e) { console.error(`✗ ${e.message}`); process.exitCode = 1; }
finally { await db.end(); }
