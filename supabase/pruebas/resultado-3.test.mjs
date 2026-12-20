// Resultado 3 (etapa 15 · C13): todos los años, morosidad, y el aviso a la dueña cuando cambia un gasto fijo.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2;
async function persona(rol, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eid }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, rol + " T13", rol]);
  return { id, eid };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
before(async () => {
  t = await abrir("prueba-resultado-3");
  u.duena = await persona("dueno"); u.rec = await persona("recepcion");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'resultado_2',true,now(),now()), ($2,'resultado_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g, g2]);
});
after(async () => t && t.cerrar());

test("permisos: recepción y otro gimnasio reciben error, nunca una lista vacía", async () => {
  for (const f of ["cambios_gastos_fijos", "morosidad_resultado", "resultado_todo"]) {
    await como(u.rec.id, () => t.falla(() => t.q(`select public.${f}($1)`, [t.g]), /Sin permiso|no le dio|permiso/i));
    await como(u.duena2.id, () => t.falla(() => t.q(`select public.${f}($1)`, [t.g]), /Sin permiso/));
  }
});

test("un gasto fijo nuevo, uno que cambia de monto y uno que termina avisan una vez a la dueña", async () => {
  const [{ id: f1 }] = await como(u.duena.id, () => t.q(`select public.guardar_gasto_fijo($1,'alquiler','Local',100000,null) id`, [t.g]));
  await t.q(`update public.gastos_fijos set monto = 120000 where id = $1`, [f1]);
  await como(u.duena.id, () => t.q(`select public.terminar_gasto_fijo($1, (date_trunc('month', now()) + interval '1 month')::date)`, [f1]));
  const a = (await como(u.duena.id, () => t.q(`select public.cambios_gastos_fijos($1) r`, [t.g])))[0].r;
  assert.deepEqual(a.map((x) => x.tipo).sort(), ["cambio", "nuevo", "termino"]);
  assert.equal(Number(a.find((x) => x.tipo === "cambio").monto_antes), 100000);
  assert.equal(Number(a.find((x) => x.tipo === "cambio").monto_despues), 120000);
  // el otro gimnasio no ve nada de este
  assert.equal((await como(u.duena2.id, () => t.q(`select public.cambios_gastos_fijos($1) r`, [g2])))[0].r.length, 0);
  // marcar visto: una vez sí, la segunda da error (no es un 200 con cero filas)
  await como(u.duena.id, () => t.q(`select public.visto_cambio_gasto_fijo($1)`, [a[0].id]));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.visto_cambio_gasto_fijo($1)`, [a[0].id]), /ya estaba visto/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.visto_cambio_gasto_fijo($1)`, [a[1].id]), /Sin permiso/));
  assert.equal((await como(u.duena.id, () => t.q(`select public.cambios_gastos_fijos($1) r`, [t.g])))[0].r.length, 2);
});

test("sin la llave no avisa", async () => {
  await t.q(`update public.funciones_nuevas_gimnasio set activa = false where gimnasio_id = $1 and clave = 'resultado_2'`, [t.g]);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.morosidad_resultado($1)`, [t.g]), /no está prendida/));
  const antes = (await t.q(`select count(*)::int c from public.gastos_fijos_cambios where gimnasio_id = $1`, [t.g]))[0].c;
  await como(u.duena.id, () => t.q(`select public.guardar_gasto_fijo($1,'otros','Sin llave',10,null)`, [t.g]));
  assert.equal((await t.q(`select count(*)::int c from public.gastos_fijos_cambios where gimnasio_id = $1`, [t.g]))[0].c, antes);
  await t.q(`update public.funciones_nuevas_gimnasio set activa = true where gimnasio_id = $1 and clave = 'resultado_2'`, [t.g]);
});

test("morosidad y todos los años dan números coherentes", async () => {
  const m = (await como(u.duena.id, () => t.q(`select public.morosidad_resultado($1) r`, [t.g])))[0].r;
  assert.ok(Number(m.socios_que_deben) >= 0 && Number(m.monto_adeudado) >= 0 && "pct_socios" in m);
  const r = (await como(u.duena.id, () => t.q(`select public.resultado_todo($1) r`, [t.g])))[0].r;
  assert.ok(r.meses.length >= 1);
  assert.equal(r.anios.reduce((s, a) => s + Number(a.meses), 0), r.meses.length);
  assert.ok(Math.abs(r.anios.reduce((s, a) => s + Number(a.salio), 0) - r.meses.reduce((s, x) => s + Number(x.salio), 0)) < 0.01);
});
