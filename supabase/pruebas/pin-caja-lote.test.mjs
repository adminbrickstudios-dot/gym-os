// Etapa 21 · 1 (caj-3): Caja con un operador PIN. El operador (Martín, encargado) en la sesión de una PC de recepción
// tiene que poder leer y cobrar lo que su rol permite, también dentro de lote_lecturas; otro gimnasio y un rol sin permiso dan error.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uPc, uMartin, uOtro, tokenMartin, socio, g2;
before(async () => {
  t = await abrir("prueba-pin-caja");
  const crear = async (gim, rol, n) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gim, u, n, rol]);
    return u;
  };
  await t.q(`insert into public.cajas (gimnasio_id, sede_id, nombre) values ($1,$2,'Mostrador')`, [t.g, t.sede]);
  uPc = await crear(t.g, "recepcion", "PC Recepción"); uMartin = await crear(t.g, "encargado", "Martín");
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'caja_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,'Socio','Pin','+5490000111222') returning id`, [t.g]);
  await como(uMartin, () => t.q(`select public.guardar_mi_pin($1, '5823')`, [t.g]));
  tokenMartin = (await como(uPc, async () => (await t.q(`select public.entrar_con_pin($1, '5823') as r`, [t.g]))[0].r)).token;
  const [{ id: gb }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro PIN',$1,'America/Argentina/Buenos_Aires') returning id`, [`otro-pin-${Date.now()}`]);
  g2 = gb; uOtro = await crear(g2, "recepcion", "Otra");
});
after(async () => t && t.cerrar());
async function como(u, fn, token = null) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false), set_config('request.headers', $2, false)`,
    [JSON.stringify({ sub: u, role: "authenticated" }), JSON.stringify(token ? { "x-gymos-operador": token } : {})]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false), set_config('request.headers', '', false)`); }
}
const lecturas = () => [
  ["ficha_socio", { p_socio_id: socio }],
  ["precios_venta", { p_sede_id: t.sede, p_socio_id: socio }],
  ["mi_turno_caja", { p_sede_id: t.sede }],
  ["caja_para_cobrar", { p_sede_id: t.sede }],
  ["stock_productos", { p_gimnasio_id: t.g }],
  ["operador_actual", { p_gimnasio_id: t.g }],
];

test("operador PIN (encargado en una PC de recepción): cada lectura de Caja anda suelta y dentro del lote", async () => {
  const fallan = [];
  for (const [f, a] of lecturas()) {
    try { await como(uPc, () => t.q(`select public.${f}(${Object.keys(a).map((k, i) => `${k} => $${i + 1}`).join(", ")})`, Object.values(a)), tokenMartin); }
    catch (e) { fallan.push(`${f}: ${e.message}`); }
  }
  assert.deepEqual(fallan, [], "lecturas sueltas con operador PIN");
  const lote = await como(uPc, async () => (await t.q(`select public.lote_lecturas($1::jsonb) r`, [JSON.stringify(lecturas().map(([f, a]) => ({ f, a })))]))[0].r, tokenMartin);
  assert.equal(lote.length, lecturas().length);
});

test("permisos en negativo: otro gimnasio y sin rol dan error con operador PIN", async () => {
  await como(uOtro, () => t.falla(() => t.q(`select public.ficha_socio($1)`, [socio]), /Sin permiso/), tokenMartin);
  await como(uOtro, () => t.falla(() => t.q(`select public.lote_lecturas($1::jsonb)`, [JSON.stringify([{ f: "ficha_socio", a: { p_socio_id: socio } }])]), /Sin permiso/), tokenMartin);
  const sinRol = (await t.q(`insert into auth.users (email) values ($1) returning id`, [`sinrol${Math.random()}@ejemplo.invalid`]))[0].id;
  await como(sinRol, () => t.falla(() => t.q(`select public.ficha_socio($1)`, [socio]), /Sin permiso/), tokenMartin);
});

test("ni más ni menos: el PIN de recepción cobra y lee la ficha, pero no hace lo de encargado; el de encargado sí", async () => {
  const uAna = (await t.q(`insert into auth.users (email) values ($1) returning id`, [`ana${Math.random()}@ejemplo.invalid`]))[0].id;
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Ana','recepcion')`, [t.g, uAna]);
  await como(uAna, () => t.q(`select public.guardar_mi_pin($1, '4827')`, [t.g]));
  const tokAna = (await como(uPc, async () => (await t.q(`select public.entrar_con_pin($1, '4827') as r`, [t.g]))[0].r)).token;
  await como(uPc, () => t.q(`select public.ficha_socio($1)`, [socio]), tokAna);
  await como(uPc, () => t.falla(() => t.q(`select public.cajas_para_revisar($1)`, [t.g]), /puso su PIN\) no puede/), tokAna);
  await como(uPc, () => t.q(`select public.cajas_para_revisar($1)`, [t.g]), tokenMartin);
  await como(uPc, () => t.falla(() => t.q(`select public.lote_lecturas($1::jsonb)`, [JSON.stringify([{ f: "cajas_para_revisar", a: { p_gimnasio_id: t.g } }])]), /puso su PIN\) no puede/), tokAna);
});
