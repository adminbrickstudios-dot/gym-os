// Vuelta 3 · 4 (8/12): orden guardado, notas, campos del alta y "cambiar solo esta" clase (llave mejoras_listas).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, act, otro;
const usuario = async (gim, rol) => {
  const [{ id }] = await t.q(`insert into auth.users (email) values (gen_random_uuid() || '@ejemplo.invalid') returning id`);
  const [{ id: eq }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gim, id, rol, rol]);
  return { id, eq };
};
const como = (quien, sql, params) => t.comoUsuario(quien.id, async () => (await t.q(sql, params))[0]);
const quedando = async (quien, sql, params) => {
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: quien.id, role: "authenticated" })]);
  return (await t.q(sql, params))[0];
};
const clase = async (dias, cupo = 10) => (await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo)
  values ($1,$2,$3, now() + make_interval(days => $4), now() + make_interval(days => $4, hours => 1), $5) returning id`, [t.g, t.sede, act, dias, cupo]))[0].id;

before(async () => {
  t = await abrir("prueba-lo-grande");
  for (const rol of ["dueno", "recepcion", "profe"]) u[rol] = await usuario(t.g, rol);
  [{ id: otro }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-lo-grande-otro','Otro') returning id`);
  u.ajeno = await usuario(otro, "dueno");
  [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Funcional prueba') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

test("sin la llave: todo lo nuevo da error y el alta pide todo", async () => {
  const c = await clase(3);
  for (const [sql, p] of [
    [`select public.mi_orden_listas($1)`, [t.g]], [`select public.notas_de($1,'clase',$2)`, [t.g, c]], [`select public.campos_alta_panel($1)`, [t.g]],
    [`select public.cambiar_clase($1, now() + interval '4 days', 60, 10, null)`, [c]],
  ]) await t.falla(() => como(u.dueno, sql, p));
  assert.deepEqual((await t.q(`select privado.campos_alta($1) c`, [t.g]))[0].c, { dni: true, nacimiento: true, mail: true });
});

test("el orden queda guardado por persona y buscar_socios lo usa", async () => {
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'mejoras_listas',true,now(),now())`, [t.g]);
  const nombres = async (quien) => (await t.comoUsuario(quien.id, () => t.q(`select nombre from public.buscar_socios($1,'',600)`, [t.g]))).map((x) => x.nombre);
  const porNombre = await nombres(u.recepcion);
  await quedando(u.recepcion, `select public.guardar_orden_lista($1,'socios','vence')`, [t.g]);
  const porVence = await nombres(u.recepcion);
  assert.equal(porVence.length, porNombre.length);
  assert.notDeepEqual(porVence, porNombre);
  assert.deepEqual(await nombres(u.dueno), porNombre, "a la dueña no le cambia");
  await t.falla(() => quedando(u.recepcion, `select public.guardar_orden_lista($1,'socios','cualquiera')`, [t.g]), /Orden desconocido/);
});

test("notas: cada rol donde le toca; la saca el autor o el dueño", async () => {
  const c = await clase(3);
  const { v } = await quedando(u.recepcion, `select public.agregar_nota_sobre($1,'clase',$2,'Falta una soga') v`, [t.g, c]);
  assert.equal((await como(u.dueno, `select public.notas_de($1,'clase',$2) r`, [t.g, c])).r.length, 1);
  await t.falla(() => como(u.profe, `select public.notas_de($1,'clase',$2)`, [t.g, c]), /Sin permiso/);
  for (const quien of [u.profe, u.ajeno]) await t.falla(() => como(quien, `select public.agregar_nota_sobre($1,'clase',$2,'x')`, [t.g, c]));
  await quedando(u.dueno, `select public.anular_nota_sobre($1,$2)`, [t.g, v]);
  assert.equal((await como(u.dueno, `select public.notas_de($1,'clase',$2) r`, [t.g, c])).r.length, 0);
});

test("cambiar solo esta: la vieja queda cancelada, las reservas pasan a la nueva y no se puede dos veces", async () => {
  const c = await clase(3);
  const [{ id: s }] = await t.q(`select id from public.socios where gimnasio_id = $1 limit 1`, [t.g]);
  await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [t.g, c, s]);
  await t.falla(() => como(u.recepcion, `select public.cambiar_clase($1, now() + interval '4 days', 60, 10, null)`, [c]));
  await t.falla(() => como(u.ajeno, `select public.cambiar_clase($1, now() + interval '4 days', 60, 10, null)`, [c]));
  await t.falla(() => como(u.dueno, `select public.cambiar_clase($1, now() - interval '1 day', 60, 10, null)`, [c]), /no hayan pasado/);
  const { n } = await quedando(u.dueno, `select public.cambiar_clase($1, now() + interval '4 days', 90, 12, $2) n`, [c, u.profe.eq]);
  const [r] = await t.q(`select (select count(*)::int from public.reservas where clase_id=$1 and estado='confirmada') nuevas,
    (select count(*)::int from public.reservas where clase_id=$2 and estado<>'cancelada') viejas, (select cancelada_en is not null from public.clases where id=$2) cancelada,
    (select count(*)::int from public.avisos_pendientes where clase_id=$1) avisos`, [n, c]);
  assert.deepEqual(r, { nuevas: 1, viejas: 0, cancelada: true, avisos: 1 });
  await t.falla(() => quedando(u.dueno, `select public.cambiar_clase($1, now() + interval '5 days', 60, 10, null)`, [c]), /ya no está/);
});

test("alta sin DNI ni fecha: se pregunta si es menor", async () => {
  await quedando(u.dueno, `select public.guardar_campos_alta($1, false, false, false)`, [t.g]);
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,'logrande.ejemplo.invalid','propio')`, [t.g]);
  await t.q(`update public.landing_gimnasio set publicada = true where gimnasio_id = $1`, [t.g]);
  const [{ v }] = await t.q(`select coalesce(max(version), null) v from public.reglamentos where gimnasio_id = $1`, [t.g]);
  const alta = async (datos) => (await t.q(`select public.alta_online('logrande.ejemplo.invalid', null, $1::jsonb, $2, null) r`, [JSON.stringify(datos), v]))[0].r;
  const datos = { nombre: "Sin", apellido: "Datos", telefono: "000 555 9911" };
  await t.falla(() => alta(datos), /menor de 18/);
  const r = await alta({ ...datos, es_menor: "no" });
  assert.equal(r.ya_socio, false);
  const [s] = await t.q(`select dni, fecha_nacimiento from public.socios where id = $1`, [r.socio_id]);
  assert.deepEqual([s.dni, s.fecha_nacimiento], [null, null]);
});
