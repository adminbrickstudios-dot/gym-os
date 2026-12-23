// Etapa 21 · 1 (Adenda 23/12): como el PIN manda el rol de quien lo puso, se prueba lo que lo vuelve seguro:
// a) 5 intentos fallidos lo bloquean un rato y quedan registrados; b) vence por inactividad según la configuración del gimnasio;
// c) cada acción queda a nombre de quien puso el PIN; d) el PIN de otro gimnasio, o de alguien dado de baja, no sirve.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uPc, uAna, uMartin, uOtra, eAna, eMartin, caja, g2;
before(async () => {
  t = await abrir("prueba-pin-seg");
  const crear = async (gim, rol, n) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    const [{ id: e }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gim, u, n, rol]);
    return [u, e];
  };
  [{ id: caja }] = await t.q(`insert into public.cajas (gimnasio_id, sede_id, nombre) values ($1,$2,'Mostrador') returning id`, [t.g, t.sede]);
  [uPc] = await crear(t.g, "recepcion", "PC Recepción"); [uAna, eAna] = await crear(t.g, "recepcion", "Ana"); [uMartin, eMartin] = await crear(t.g, "encargado", "Martín");
  const [{ id: gb }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro PIN seg',$1,'America/Argentina/Buenos_Aires') returning id`, [`otro-pin-seg-${Date.now()}`]);
  g2 = gb; [uOtra] = await crear(g2, "recepcion", "Otra PC");
  await como(uAna, () => t.q(`select public.guardar_mi_pin($1, '4827')`, [t.g]));
  await como(uMartin, () => t.q(`select public.guardar_mi_pin($1, '5823')`, [t.g]));
});
after(async () => t && t.cerrar());
async function como(u, fn, token = null) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false), set_config('request.headers', $2, false)`,
    [JSON.stringify({ sub: u, role: "authenticated" }), JSON.stringify(token ? { "x-gymos-operador": token } : {})]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false), set_config('request.headers', '', false)`); }
}
const poner = (u, pin) => como(u, async () => (await t.q(`select public.entrar_con_pin($1, $2) as r`, [t.g, pin]))[0].r);
const limpiarIntentos = () => t.q(`delete from privado.intentos_pin where gimnasio_id = $1 and usuario_id is not null`, [t.g]);

test("a) 5 intentos fallidos bloquean 10 minutos, quedan registrados, y el bloqueo es por sesión (otra PC no se bloquea)", async () => {
  await limpiarIntentos();
  for (let i = 0; i < 5; i++) assert.equal((await poner(uPc, "0001")).error, "PIN equivocado");
  const [{ n }] = await t.q(`select count(*)::int n from privado.intentos_pin where gimnasio_id = $1 and usuario_id = $2 and not ok`, [t.g, uPc]);
  assert.equal(n, 5, "los cinco intentos quedaron anotados");
  await como(uPc, () => t.falla(() => t.q(`select public.entrar_con_pin($1, '4827')`, [t.g]), /esperá 10 minutos/));
  // Pasados los 10 minutos vuelve a andar.
  await t.q(`update privado.intentos_pin set en = now() - interval '11 minutes' where gimnasio_id = $1 and usuario_id = $2`, [t.g, uPc]);
  assert.ok((await poner(uPc, "4827")).token, "pasado el bloqueo, el PIN bueno entra");
  // Otra sesión (otro usuario del gimnasio) no quedó bloqueada.
  assert.ok((await poner(uMartin, "5823")).token);
});

test("a) permisos en negativo: sin ser del gimnasio no se puede ni intentar, y un anónimo no ejecuta nada", async () => {
  await como(uOtra, () => t.falla(() => t.q(`select public.entrar_con_pin($1, '4827')`, [t.g]), /Sin permiso/));
  await t.db.query("set role anon");
  await t.falla(() => t.q(`select public.entrar_con_pin($1, '4827')`, [t.g]), /permission denied/);
  await t.falla(() => t.q(`select public.pin_actividad($1)`, [t.g]), /permission denied/);
  await t.db.query("reset role");
});

test("b) el PIN vence por inactividad según la configuración del gimnasio; el latido lo mantiene vivo", async () => {
  await limpiarIntentos();
  const ana = await poner(uPc, "4827");
  // Sin configuración (0 = apagado) no vence por falta de uso.
  await t.q(`insert into public.configuracion_entrada (gimnasio_id) values ($1) on conflict (gimnasio_id) do update set cerrar_por_inactividad_min = 0`, [t.g]);
  await t.q(`update privado.actividad_pin set ultima = now() - interval '3 hours' where equipo_id = $1`, [eAna]);
  await como(uPc, () => t.q(`select public.operador_actual($1)`, [t.g]), ana.token);
  // Con 10 minutos puestos, quieto más que eso: vence.
  await t.q(`update public.configuracion_entrada set cerrar_por_inactividad_min = 10 where gimnasio_id = $1`, [t.g]);
  await como(uPc, () => t.falla(() => t.q(`select public.operador_actual($1)`, [t.g]), /venció por falta de uso/), ana.token);
  await como(uPc, () => t.falla(() => t.q(`select public.abrir_caja($1, 0)`, [caja]), /venció por falta de uso/), ana.token);
  // Volver a poner el PIN lo revive; y el latido lo mantiene.
  const otra = await poner(uPc, "4827");
  await como(uPc, () => t.q(`select public.operador_actual($1)`, [t.g]), otra.token);
  await t.q(`update privado.actividad_pin set ultima = now() - interval '9 minutes' where equipo_id = $1`, [eAna]);
  await como(uPc, () => t.q(`select public.pin_actividad($1)`, [t.g]), otra.token);
  const [{ seg }] = await t.q(`select extract(epoch from now() - ultima)::int seg from privado.actividad_pin where equipo_id = $1`, [eAna]);
  assert.ok(seg < 5, "el latido puso la actividad en este momento");
  await t.q(`update public.configuracion_entrada set cerrar_por_inactividad_min = 0 where gimnasio_id = $1`, [t.g]);
});

test("b) el latido no sirve con un token vencido, ajeno o sin sesión del gimnasio", async () => {
  const ana = await poner(uPc, "4827");
  await como(uOtra, () => t.falla(() => t.q(`select public.pin_actividad($1)`, [t.g]), /Sin permiso/), ana.token);
  const [id, vence, firma] = ana.token.split(".");
  await como(uPc, () => t.falla(() => t.q(`select public.pin_actividad($1)`, [t.g]), /no es válido/), `${id}.${Number(vence) + 5}.${firma}`);
});

test("c) cada acción queda a nombre de quien puso el PIN, no de la PC", async () => {
  await limpiarIntentos();
  const ana = await poner(uPc, "4827");
  const turno = await como(uPc, async () => (await t.q(`select public.abrir_caja($1, 0) as id`, [caja]))[0].id, ana.token);
  const [{ por }] = await t.q(`select abierto_por as por from public.turnos_caja where id = $1`, [turno]);
  assert.equal(por, eAna, "el turno lo abrió Ana, no la PC");
  assert.equal((await como(uPc, async () => (await t.q(`select public.operador_actual($1) as o`, [t.g]))[0].o, ana.token)).nombre, "Ana");
});

test("d) un PIN de otro gimnasio, o de alguien dado de baja, no sirve", async () => {
  await limpiarIntentos();
  const ana = await poner(uPc, "4827");
  // El token de este gimnasio presentado en otro gimnasio: error.
  await como(uOtra, () => t.falla(() => t.q(`select public.operador_actual($1)`, [g2]), /otro gimnasio/), ana.token);
  // El PIN de un gimnasio no entra en otro: la persona no existe ahí.
  await como(uOtra, async () => assert.equal((await t.q(`select public.entrar_con_pin($1, '4827') as r`, [g2]))[0].r.error, "PIN equivocado"));
  // Dada de baja, el token que ya tenía deja de servir y su PIN ya no entra.
  await t.q(`update public.equipo set activo = false where id = $1`, [eAna]);
  await como(uPc, () => t.falla(() => t.q(`select public.operador_actual($1)`, [t.g]), /ya no está en el equipo/), ana.token);
  await como(uPc, () => t.falla(() => t.q(`select public.abrir_caja($1, 0)`, [caja]), /ya no está en el equipo/), ana.token);
  assert.equal((await poner(uPc, "4827")).error, "PIN equivocado");
  await t.q(`update public.equipo set activo = true where id = $1`, [eAna]);
});
