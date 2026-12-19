// Para hacer hoy (etapa 5): "¿Qué te dijo?", no molestar, plata recuperada y el filtro por persona. Solo con la llave hoy_2; dos gimnasios.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, socio, socioAjeno;
async function persona(rol, nombre, gym = null) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, nombre, rol]);
  return { id };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'hoy_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [t.g, si]);
const hoyEn = async () => (await t.q(`select (now() at time zone zona_horaria)::date::text d from public.gimnasios where id = $1`, [t.g]))[0].d;

before(async () => {
  t = await abrir("prueba-hoy-2");
  u.duena = await persona("dueno", "Dueña"); u.ana = await persona("recepcion", "Ana"); u.profe = await persona("profe", "Profe");
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, dni) values ($1, 'Lucía', 'Pérez', '30111222') returning id`, [t.g]);
  // Otro gimnasio: un socio que no es de este club.
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  [{ id: socioAjeno }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, dni) values ($1, 'Ajeno', 'Otro', '40111222') returning id`, [g2]);
});
after(async () => t && t.cerrar());

test("sin la llave no se anota ni se lee nada", async () => {
  await prender(false);
  await como(u.ana.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'respondio')`, [t.g, socio]), /no está prendida|llave|función/i));
  await como(u.ana.id, () => t.falla(() => t.q(`select public.hoy_extra($1)`, [t.g]), /no está prendida|llave|función/i));
  await prender(true);
});

test("«Va a pagar el…» pide el día; «Se da de baja» pide motivo; «No contestó» vuelve en N días", async () => {
  const hoy = await hoyEn();
  await como(u.ana.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'va_a_pagar')`, [t.g, socio]), /día en que va a pagar/));
  await como(u.ana.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'va_a_pagar', ($3::date - 1))`, [t.g, socio, hoy]), /día en que va a pagar/));
  await como(u.ana.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'se_da_de_baja', null, null, ' ')`, [t.g, socio]), /motivo/));
  await como(u.ana.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'no_contesto', null, 0)`, [t.g, socio]), /1 a 60/));
  await como(u.ana.id, () => t.q(`select public.anotar_respuesta_aviso($1, $2, 'no_contesto', null, 5)`, [t.g, socio]));
  const [{ x }] = await como(u.ana.id, () => t.q(`select public.hoy_extra($1) x`, [t.g]));
  const r = x.respuestas.find((y) => y.socio_id === socio);
  assert.equal(r.resultado, "no_contesto");
  const diff = (await t.q(`select ($1::date - $2::date) d`, [r.vuelve_en, hoy]))[0].d;
  assert.equal(Number(diff), 5);
  await como(u.ana.id, () => t.q(`select public.anotar_respuesta_aviso($1, $2, 'va_a_pagar', ($3::date + 3))`, [t.g, socio, hoy]));
  const [{ x: x2 }] = await como(u.duena.id, () => t.q(`select public.hoy_extra($1) x`, [t.g]));
  assert.equal(x2.respuestas.find((y) => y.socio_id === socio).resultado, "va_a_pagar", "queda la última respuesta");
});

test("permisos: la profe no anota ni lee, nadie anota sobre un socio de otro club, y no se lee de otro club", async () => {
  await como(u.profe.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'respondio')`, [t.g, socio]), /permiso/i));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.hoy_extra($1)`, [t.g]), /permiso/i));
  await como(u.ana.id, () => t.falla(() => t.q(`select public.anotar_respuesta_aviso($1, $2, 'respondio')`, [t.g, socioAjeno]), /no existe en este gimnasio/));
  const [{ g2 }] = await t.q(`select gimnasio_id g2 from public.socios where id = $1`, [socioAjeno]);
  await como(u.ana.id, () => t.falla(() => t.q(`select public.hoy_extra($1)`, [g2]), /permiso/i));
  // Tabla cerrada: nadie la toca directo.
  await como(u.ana.id, () => t.falla(() => t.q(`select count(*) from public.respuestas_aviso`), /permission denied|permiso/i));
});

test("no molestar: N en datos, solo dueño o encargado lo cambian, y de 0 a 60", async () => {
  await como(u.ana.id, () => t.falla(() => t.q(`select public.guardar_ajustes_hoy($1, 7)`, [t.g]), /permiso/i));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_ajustes_hoy($1, 61)`, [t.g]), /0 a 60/));
  await como(u.duena.id, () => t.q(`select public.guardar_ajustes_hoy($1, 7)`, [t.g]));
  const [{ x }] = await como(u.ana.id, () => t.q(`select public.ajustes_hoy($1) x`, [t.g]));
  assert.equal(x.no_molestar_dias, 7);
});

test("avisado hace N días: sale en «avisados» con su antigüedad", async () => {
  await t.q(`insert into public.avisos_enviados (gimnasio_id, socio_id, clave, referencia, creado_en, creado_por)
    select $1, $2, 'por_vencer', 'ref-1', now() - interval '2 days', e.id from public.equipo e where e.id = (select id from public.equipo where gimnasio_id = $1 and rol = 'recepcion' limit 1)`, [t.g, socio]);
  const [{ x }] = await como(u.ana.id, () => t.q(`select public.hoy_extra($1) x`, [t.g]));
  const a = x.avisados.find((y) => y.socio_id === socio);
  assert.ok(a && a.hace_dias >= 1 && a.hace_dias <= 3, `hace_dias=${a?.hace_dias}`);
});

test("plata recuperada hoy: cuenta lo cobrado hoy a quien estaba avisado, no lo anulado ni lo de quien nadie avisó", async () => {
  const [{ id: sede }] = await t.q(`select id from public.sedes where gimnasio_id = $1 limit 1`, [t.g]);
  const [{ id: yo }] = await t.q(`select id from public.equipo where gimnasio_id = $1 and rol = 'recepcion' limit 1`, [t.g]);
  const [{ id: sinAviso }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, dni) values ($1, 'Sin', 'Aviso', '50111222') returning id`, [t.g]);
  const [{ id: caja }] = await t.q(`select id from public.cajas where gimnasio_id = $1 and sede_id = $2 limit 1`, [t.g, sede]);
  const [{ id: turno }] = await como(u.ana.id, () => t.q(`select public.abrir_caja($1, 100) id`, [caja]));
  const pago = async (socioId, monto, anulada) => {
    const [{ id: v }] = await t.q(`insert into public.ventas (gimnasio_id, sede_id, socio_id, estado, origen, creado_por, anulada_en, anulada_por, anulada_motivo, confirmada_en)
      values ($1, $2, $3, $8, 'recepcion', $4, $5, $6, $7, now()) returning id`, [t.g, sede, socioId, yo, anulada ? new Date() : null, anulada ? yo : null, anulada ? "prueba" : null, anulada ? "anulada" : "confirmada"]);
    await t.q(`insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, aprobado_en, aprobado_por, creado_por, turno_caja_id)
      values ($1, $2, 'efectivo', $3, 'aprobado', clock_timestamp() + interval '1 second', $4, $4, $5)`, [t.g, v, monto, yo, turno]);
  };
  const [{ x: antes }] = await como(u.ana.id, () => t.q(`select public.hoy_extra($1) x`, [t.g]));
  await pago(socio, 1000, false);         // avisado: cuenta
  await pago(socio, 500, true);           // anulado: no cuenta
  await pago(sinAviso, 700, false);       // nadie le avisó: no cuenta
  const [{ x }] = await como(u.ana.id, () => t.q(`select public.hoy_extra($1) x`, [t.g]));
  assert.equal(Number(x.recuperado) - Number(antes.recuperado), 1000);
});
