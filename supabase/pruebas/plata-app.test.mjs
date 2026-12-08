// Plata (7/12) · P5 (sin plan no se informa una transferencia), P6 (los dos precios), P7 (al día se puede adelantar) y P12 (gasto gigante).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

const HOY = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
let t, dueno, recepcion;
const usuario = async (clave) => {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${clave}${Math.random()}@ejemplo.invalid`]);
  await t.q(`update public.socios set usuario_id = $2 where id = $1`, [t.ctx.socios[clave], id]);
  return id;
};
before(async () => {
  t = await abrir("prueba-plata-app", HOY);
  const crear = async (rol) => {
    const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [t.g, id, rol, rol]);
    return id;
  };
  dueno = await crear("dueno"); recepcion = await crear("recepcion");
  await t.q(`update public.configuracion_gimnasio set medios_aceptados = array['efectivo','transferencia'], alias_transferencia = 'gim.prueba', secciones_apagadas = '{}' where gimnasio_id = $1`, [t.g]);
});
after(async () => t && t.cerrar());

const transferir = (clave) => t.q(`select public.informar_transferencia($1, $2)`, [t.ctx.socios[clave], `${t.g}/${t.ctx.socios[clave]}/c.webp`]);

test("P6: mi_socio manda el precio en efectivo y el de transferencia", async () => {
  const u = await usuario("al_dia");
  await t.comoUsuario(u, async () => {
    const [{ y }] = await t.q(`select public.mi_socio($1) y`, [t.g]);
    assert.ok(Number(y.plan.precio_efectivo) > 0 && Number(y.plan.precio_transferencia) > 0, JSON.stringify(y.plan));
  });
});

test("P5: sin plan, la base no acepta la transferencia", async () => {
  const [{ id }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido) values ($1, 'Sin', 'Plan') returning id`, [t.g]);
  t.ctx.socios.sin_nada = id;
  const u = await usuario("sin_nada");
  await t.comoUsuario(u, async () => { await t.falla(() => transferir("sin_nada"), /membres[ií]a activa/); });
});

test("P7: al día se puede informar la cuota que sigue; otro socio no puede informar por él", async () => {
  const u = await usuario("por_vencer");
  const ajeno = await usuario("en_tolerancia");
  await t.comoUsuario(ajeno, async () => { await t.falla(() => transferir("por_vencer"), /permiso/i); });
  await t.comoUsuario(u, async () => {
    const [{ r }] = await t.q(`select public.informar_transferencia($1, $2) r`, [t.ctx.socios.por_vencer, `${t.g}/${t.ctx.socios.por_vencer}/c.webp`]);
    assert.ok(Number(r.monto) > 0);
  });
});

test("P12: un gasto enorme dice que es demasiado grande; la recepción sigue sin poder cargarlo", async () => {
  await t.comoUsuario(dueno, async () => {
    await t.falla(() => t.q(`select public.cargar_gasto($1, current_date, 'alquiler', 'x', 99999999999999)`, [t.g]), /demasiado grande/);
    await t.falla(() => t.q(`select public.guardar_gasto_fijo($1, 'alquiler', 'x', 99999999999999)`, [t.g]), /demasiado grande/);
    await t.falla(() => t.q(`select public.guardar_presupuesto_gasto($1, 'alquiler', 99999999999999)`, [t.g]), /demasiado grande/);
    await t.falla(() => t.q(`select public.cargar_gasto($1, current_date, 'alquiler', 'x', 0)`, [t.g]), /mayor a cero/);
  });
  await t.comoUsuario(recepcion, async () => { await t.falla(() => t.q(`select public.cargar_gasto($1, current_date, 'alquiler', 'x', 100)`, [t.g]), /permiso/i); });
});
