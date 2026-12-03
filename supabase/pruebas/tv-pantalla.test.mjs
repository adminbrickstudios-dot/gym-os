// Vuelta grande · ítem 24 · La pantalla del gimnasio. Con la llave apagada, tv_estado no manda nada nuevo (la TV se ve como antes);
// prendida, las clases de hoy con cupo, los que entraron en la última hora y los logros (nombre e inicial, sin el socio_id).
// Sin token válido, error (nunca una pantalla vacía).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, socio;
before(async () => {
  t = await abrir("prueba-tv-pantalla");
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, fecha_nacimiento)
    values ($1, 'Tomás', 'Televisión', (privado.dia_local(now(), 'America/Argentina/Buenos_Aires') - interval '20 years')::date) returning id`, [t.g]);
  await t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, resultado, via_acceso, color, motivo, texto)
             values ($1, $2, $3, now() - interval '10 minutes', 'entro', 'recepcion', 'verde', 'al_dia', 'Al día')`, [t.g, t.sede, socio]);
});
after(async () => t && t.cerrar());

test("apagada: nada nuevo", async () => {
  const [{ r }] = await t.q(`select privado.tv_extra($1, $2) r`, [t.g, t.sede]);
  assert.deepEqual(r, {});
});

test("prendida: clases de hoy, última hora y logros con nombre e inicial", async () => {
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en) values ($1, 'pantalla_gimnasio', true, now())
             on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  const [{ r }] = await t.q(`select privado.tv_extra($1, $2) r`, [t.g, t.sede]);
  assert.ok(Array.isArray(r.clases_hoy));
  assert.ok(r.entradas_hora >= 1);
  const l = r.logros.find((x) => x.nombre === "Tomás T.");
  assert.equal(l.logro, "cumple");
  assert.equal(l.socio_id, undefined);
  assert.ok(!JSON.stringify(r).includes("Televisión"));
});

test("sin token válido, error", async () => {
  await t.falla(() => t.q(`select public.tv_estado('no-es-un-token')`), /no está autorizada/);
});
