// Vuelta 3 (8/12): riesgo con puntaje (llave riesgo_puntaje) y el primer mes del socio nuevo (llave primer_mes).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, plan, otro;
const usuario = async (gim, rol) => {
  const [{ id }] = await t.q(`insert into auth.users (email) values (gen_random_uuid() || '@ejemplo.invalid') returning id`);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gim, id, rol, rol]);
  return id;
};
const llave = (clave, activa) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,$2,$3,now(),now())
  on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [t.g, clave, activa]);
async function socio(nombre, { inicio = 120, cubre = [-20, 10], vino = [] } = {}) {
  const [{ id: s }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido) values ($1,$2,'Vuelta') returning id`, [t.g, nombre]);
  const [{ id: su }] = await t.q(`insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1,$2,$3, now() - make_interval(days => $4)) returning id`, [t.g, s, plan, inicio]);
  await t.q(`insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, motivo)
             values ($1,$2,$3, now() + make_interval(days => $4), now() + make_interval(days => $5), 'cortesia', 'prueba')`, [t.g, su, s, cubre[0], cubre[1]]);
  for (const d of vino) await t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto)
                                   values ($1,$2,$3, now() - make_interval(days => $4), 'recepcion', 'entro', 'verde', 'al_dia', 'Al día')`, [t.g, t.sede, s, d]);
  return s;
}
const como = (quien, sql, params) => t.comoUsuario(quien, async () => (await t.q(sql, params))[0]);

before(async () => {
  t = await abrir("prueba-vuelta3");
  for (const rol of ["dueno", "recepcion", "profe"]) u[rol] = await usuario(t.g, rol);
  [{ id: otro }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-vuelta3-otro','Otro') returning id`);
  u.ajeno = await usuario(otro, "dueno");
  [{ id: plan }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','V3',1,'continua') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

test("riesgo: sin la llave igual que antes; con la llave suma al que venía poco y dejó, con puntaje y cobrar", async () => {
  const poco = await socio("Poco", { cubre: [-25, 5], vino: [40, 50] });
  const sin = (await como(u.recepcion, `select public.riesgo_baja($1) r`, [t.g])).r;
  assert.equal(sin.find((x) => x.socio_id === poco), undefined);
  assert.ok(sin.every((x) => !("puntaje" in x)));
  await llave("riesgo_puntaje", true);
  const r = (await como(u.recepcion, `select public.riesgo_baja($1) r`, [t.g])).r.find((x) => x.socio_id === poco);
  assert.match(r.porque[0], /^Hace \d+ días que no viene$/);
  assert.match(r.porque[1], /^Vence el/);
  assert.deepEqual([r.puntaje, r.nivel, r.cobrar], [4, "alto", true]);
});

test("primer mes: cada nuevo en su paso, y lo marcado no vuelve", async () => {
  await t.falla(() => como(u.dueno, `select public.primer_mes_pendientes($1)`, [t.g]));
  await llave("primer_mes", true);
  const a = await socio("Uno", { inicio: 0 }), b = await socio("Siete", { inicio: 7 }), c = await socio("Catorce", { inicio: 15 }), d = await socio("Treinta", { inicio: 31 });
  const ver = async () => (await como(u.recepcion, `select public.primer_mes_pendientes($1) r`, [t.g])).r;
  const lista = await ver();
  assert.deepEqual([a, b, c, d].map((id) => lista.find((x) => x.socio_id === id)?.dia), [1, 7, 14, 30]);
  assert.equal(lista.find((x) => x.socio_id === d).cobrar, true);
  assert.match(lista.find((x) => x.socio_id === a).mensaje, /Hola Uno!/);
  const hacer = (await como(u.recepcion, `select public.para_hacer_hoy($1) r`, [t.g])).r.find((x) => x.clave === "primer_mes");
  assert.equal(hacer.cantidad, lista.length);
  const ref = lista.find((x) => x.socio_id === c).referencia;
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: u.recepcion, role: "authenticated" })]);
  await t.q(`select public.marcar_avisado($1, 'invitacion_clase', $2)`, [c, ref]);
  assert.equal((await ver()).find((x) => x.socio_id === c), undefined);
});

test("permisos: el profe y otro gimnasio dan error", async () => {
  for (const quien of [u.profe, u.ajeno]) {
    await t.falla(() => como(quien, `select public.primer_mes_pendientes($1)`, [t.g]));
    await t.falla(() => como(quien, `select public.riesgo_baja($1)`, [t.g]));
  }
});

test("Wellhub: la primera vez dice de quién es, después alcanza el código; una visita por día y nada de plata", async () => {
  const s = await socio("Welly", { cubre: [-60, -30] });
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: u.recepcion, role: "authenticated" })]);
  const entrar = async (cod, quien = null) => (await t.q(`select public.registrar_pase_externo($1,'wellhub',$2,$3) r`, [t.g, cod, quien]))[0].r;
  await t.falla(() => entrar("ab 123"), /apagada|no está prendida|prend/i);
  await llave("pases_externos", true);
  await t.falla(() => entrar("ab 123"), /todavía no está asignado/);
  const plata = async () => (await t.q(`select (select count(*) from public.pagos where gimnasio_id=$1)::int + (select count(*) from public.ventas where gimnasio_id=$1)::int n`, [t.g]))[0].n;
  const antes = await plata();
  assert.deepEqual([(await entrar("ab 123", s)).texto, (await entrar("AB123")).ya], ["Entra por Wellhub", true]);
  assert.equal((await t.q(`select count(*)::int n from public.ingresos where socio_id=$1 and motivo='pase_externo'`, [s]))[0].n, 1);
  assert.equal(await plata(), antes);
  for (const quien of [u.profe, u.ajeno]) await t.falla(() => como(quien, `select public.registrar_pase_externo($1,'wellhub','AB123')`, [t.g]));
});
