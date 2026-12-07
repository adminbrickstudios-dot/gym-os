// Plata (7/12) · P4: lo cobrado sin abrir la caja se ve en el cierre del día; el efectivo y el sobra/falta no cambian.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

const HOY = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
let t, dueno, recepcion;
before(async () => {
  t = await abrir("prueba-cierre-sin-turno", HOY);
  const crear = async (rol) => {
    const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [t.g, id, rol, rol]);
    return id;
  };
  dueno = await crear("dueno"); recepcion = await crear("recepcion");
});
after(async () => t && t.cerrar());

test("una transferencia sin turno aparece en el día; antes no había nada que mostrar", async () => {
  // Los casos testigo ya traen cobros de hoy: se mira lo que suma esta transferencia.
  const total = (c) => Number(c.find((m) => m.medio === "transferencia")?.total ?? 0);
  let antes;
  await t.comoUsuario(dueno, async () => { antes = total((await t.q(`select public.cobros_sin_turno($1) c`, [t.sede]))[0].c); });
  const [{ id: venta }] = await t.q(`insert into public.ventas (gimnasio_id, sede_id, socio_id, estado, origen, confirmada_en)
    values ($1, $2, $3, 'confirmada', 'recepcion', now()) returning id`, [t.g, t.sede, t.ctx.socios.al_dia]);
  await t.q(`insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, aprobado_en) values ($1, $2, 'transferencia', 25000, 'aprobado', now())`, [t.g, venta]);
  await t.comoUsuario(dueno, async () => {
    const [{ z }] = await t.q(`select public.reporte_dia($1) z`, [t.sede]);
    assert.equal(z.turnos.length, 0, "sin caja abierta, el reporte de turnos no cambia");
    const [{ c }] = await t.q(`select public.cobros_sin_turno($1) c`, [t.sede]);
    assert.equal(total(c), antes + 25000);
    assert.ok(c.every((m) => m.medio !== "efectivo"));
    const [{ ayer }] = await t.q(`select public.cobros_sin_turno($1, current_date - 400) ayer`, [t.sede]);
    assert.deepEqual(ayer, [], "un día sin nada no trae nada");
  });
});

test("permisos: la recepción, otro gimnasio y sin sesión reciben error", async () => {
  await t.comoUsuario(recepcion, async () => { await t.falla(() => t.q(`select public.cobros_sin_turno($1)`, [t.sede]), /permiso/i); });
  const [{ id: otro }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-cierre-otro', 'Otro') returning id`);
  const [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ('ajeno-cierre@ejemplo.invalid') returning id`);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'ajeno','dueno')`, [otro, ajeno]);
  await t.comoUsuario(ajeno, async () => { await t.falla(() => t.q(`select public.cobros_sin_turno($1)`, [t.sede]), /permiso/i); });
  await t.db.query("savepoint a");
  await t.db.query("set local role anon");
  await t.falla(() => t.q(`select public.cobros_sin_turno($1)`, [t.sede]), /permission denied|permiso/i);
  await t.db.query("rollback to savepoint a");
});
