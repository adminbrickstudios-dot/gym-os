// Vuelta grande 29/11 · ítem 2: qué va en el lateral, por gimnasio y por rol (guardar_lateral, contexto_pantalla).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, dueno, recepcion, ajeno;
const sello = Math.random().toString(36).slice(2, 8);
before(async () => {
  t = await abrir("prueba-lateral");
  const usuario = async (q) => (await t.q(`insert into auth.users (email) values ($1) returning id`, [`${q}-${sello}@ejemplo.invalid`]))[0].id;
  dueno = await usuario("dueno"); recepcion = await usuario("rec"); ajeno = await usuario("ajeno");
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Dueña','dueno'), ($1,$3,'Rece','recepcion')`, [t.g, dueno, recepcion]);
  const [{ id: otro }] = await t.q(`insert into public.gimnasios (nombre, slug) values ('Otro', $1) returning id`, [`otro-${sello}`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Ajeno','dueno')`, [otro, ajeno]);
});
after(async () => t && t.cerrar());

test("el dueño elige el lateral de un rol; el contexto de ese rol lo trae en el mismo viaje; null vuelve a lo de siempre", async () => {
  await t.comoUsuario(dueno, async () => {
    const [{ r }] = await t.q(`select public.guardar_lateral($1, 'recepcion', array['entrada','socios','clases']) r`, [t.g]);
    assert.deepEqual(r.recepcion, ["entrada", "socios", "clases"]);
    const [{ c }] = await t.q(`select public.contexto_pantalla($1) c`, [t.g]);
    assert.equal(c.lateral, null, "el dueño no eligió el suyo: lo de siempre");
  });
  // comoUsuario revierte lo que hace al terminar: lo que guardó la dueña se deja acá (como superusuario) para leerlo como recepción.
  await t.q(`update public.configuracion_gimnasio set lateral_principal = '{"recepcion":["entrada","socios","clases"]}' where gimnasio_id = $1`, [t.g]);
  await t.comoUsuario(recepcion, async () => {
    const [{ l }] = await t.q(`select public.lateral_panel($1, 'recepcion') l`, [t.g]);
    assert.deepEqual(l, ["entrada", "socios", "clases"], "lateral_panel para la recepción");
    const [{ c }] = await t.q(`select public.contexto_pantalla($1) c`, [t.g]);
    assert.deepEqual(c.lateral, ["entrada", "socios", "clases"]);
  });
  await t.comoUsuario(dueno, async () => {
    const [{ r }] = await t.q(`select public.guardar_lateral($1, 'recepcion', null) r`, [t.g]);
    assert.equal(r.recepcion, undefined);
  });
});

test("valida: sección desconocida, repetida, más de 6 y rol desconocido dan error", async () => {
  await t.comoUsuario(dueno, async () => {
    await t.falla(() => t.q(`select public.guardar_lateral($1, 'dueno', array['nada'])`, [t.g]), /desconocida/);
    await t.falla(() => t.q(`select public.guardar_lateral($1, 'dueno', array['caja','caja'])`, [t.g]), /repetida/);
    await t.falla(() => t.q(`select public.guardar_lateral($1, 'dueno', array['entrada','hoy','clases','socios','mensajes','extras','caja'])`, [t.g]), /hasta 6/);
    await t.falla(() => t.q(`select public.guardar_lateral($1, 'jefe', array['caja'])`, [t.g]), /Rol desconocido/);
  });
});

test("permisos en negativo: la recepción y el dueño de otro gimnasio no pueden cambiarlo (error, nunca nada)", async () => {
  await t.comoUsuario(recepcion, () => t.falla(() => t.q(`select public.guardar_lateral($1, 'recepcion', array['caja'])`, [t.g]), /permiso|acceso/i));
  await t.comoUsuario(ajeno, () => t.falla(() => t.q(`select public.guardar_lateral($1, 'dueno', array['caja'])`, [t.g]), /permiso|acceso/i));
});
