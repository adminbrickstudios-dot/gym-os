// Vuelta grande · ítem 9 · Caja que se abre sola con el saldo que quedó (aunque no se haya contado) y su registro de movimientos.
// Reproduce el error de plata del 0c: turno contado en $95.000 y después dos cerrados solos sin contar ($30.000 y $25.000) → antes sugería
// $95.000; ahora $25.000, marcado "sin contar". Todo en una transacción que se revierte.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, caja, due, rec, recId, profe, ajeno, dueId;
const sello = Math.random().toString(36).slice(2, 8);
before(async () => {
  t = await abrir(`prueba-caja-sola-${sello}`);
  [{ id: caja }] = await t.q(`insert into public.cajas (gimnasio_id, sede_id, nombre) values ($1,$2,'Mostrador') returning id`, [t.g, t.sede]);
  await t.q(`update public.cajas set activa = false where gimnasio_id = $1 and id <> $2`, [t.g, caja]);   // el gimnasio nuevo trae su caja: queda una sola
  const persona = async (rol, nombre, g = t.g) => {
    const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}-${sello}-${nombre}@ejemplo.invalid`]);
    const [{ id: eq }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [g, id, nombre, rol]);
    return [id, eq];
  };
  [due, dueId] = await persona("dueno", "Dueña");
  [rec, recId] = await persona("recepcion", "Rece");
  [profe] = await persona("profe", "Profe");
  const [{ id: otro }] = await t.q(`insert into public.gimnasios (nombre, slug) values ('Otro', $1) returning id`, [`otro-${sello}`]);
  [ajeno] = await persona("dueno", "Ajeno", otro);
  await t.q(`insert into public.configuracion_caja (gimnasio_id, fondo_fijo, abrir_sola) values ($1, 0, true) on conflict (gimnasio_id) do update set fondo_fijo = 0, abrir_sola = true`, [t.g]);
  // A: contado, dejó $95.000. B y C, después: cerrados solos sin contar (el sistema esperaba $30.000 y $25.000).
  await t.q(`insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, abierto_en, monto_inicial, cerrado_en, cerrado_por, monto_contado, monto_esperado)
             values ($1,$2,$3, now() - interval '30 hours', 50000, now() - interval '29 hours', $3, 95000, 95000)`, [t.g, caja, dueId]);
  for (const [horas, monto] of [[20, 30000], [10, 25000]]) {
    await t.q(`insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, abierto_en, monto_inicial, cerrado_en, sin_contar, sin_contar_en, monto_esperado)
               values ($1,$2,$3, now() - make_interval(hours => $4), $5, now() - make_interval(hours => $4) + interval '1 hour', true, now() - make_interval(hours => $4) + interval '1 hour', $5)`,
      [t.g, caja, recId, horas, monto]);
  }
});
after(async () => t && t.cerrar());

test("0c: el saldo sugerido es el del último turno aunque no se haya contado ($95.000 → $25.000), marcado sin contar", async () => {
  await t.comoUsuario(rec, async () => {
    const [{ x }] = await t.q(`select public.caja_para_cobrar($1) as x`, [t.sede]);
    const libre = x.libres.find((l) => l.caja_id === caja);
    assert.equal(Number(libre.fondo_sugerido), 25000);
    assert.equal(libre.fondo_sin_contar, true);
  });
});

test("con fondo fijo, manda el fondo fijo (y no es sin contar)", async () => {
  await t.q(`savepoint f`);
  await t.q(`insert into public.configuracion_caja (gimnasio_id, fondo_fijo) values ($1, 10000) on conflict (gimnasio_id) do update set fondo_fijo = 10000`, [t.g]);
  await t.comoUsuario(rec, async () => {
    const [{ x }] = await t.q(`select public.caja_para_cobrar($1) as x`, [t.sede]);
    const libre = x.libres.find((l) => l.caja_id === caja);
    assert.equal(Number(libre.fondo_sugerido), 10000);
    assert.equal(libre.fondo_sin_contar, false);
  });
  await t.q(`rollback to savepoint f`);
});

test("abrir sola: abre con $25.000 sin contar; la segunda llamada devuelve la misma caja; se corrige el saldo", async () => {
  await t.comoUsuario(rec, async () => {
    const [{ r }] = await t.q(`select public.abrir_caja_sola($1) as r`, [t.sede]);
    assert.equal(r.abierta, true);
    assert.equal(Number(r.fondo), 25000);
    assert.equal(r.fondo_sin_contar, true);
    const [{ r: r2 }] = await t.q(`select public.abrir_caja_sola($1) as r`, [t.sede]);
    assert.equal(r2.turno_id, r.turno_id);
    assert.equal(r2.abierta, false);
    // Lo que quedó en la tabla se mira como admin (la recepción no lee turnos_caja: arqueo ciego).
    await t.q(`reset role`);
    const [{ n }] = await t.q(`select count(*)::int n from public.turnos_caja where caja_id = $1 and cerrado_en is null`, [caja]);
    assert.equal(n, 1);
    await t.q(`set local role authenticated`);
    await t.q(`select public.corregir_fondo($1, 24000)`, [r.turno_id]);
    await t.q(`reset role`);
    const [tu] = await t.q(`select monto_inicial, fondo_sin_contar, abierto_solo from public.turnos_caja where id = $1`, [r.turno_id]);
    await t.q(`set local role authenticated`);
    assert.equal(Number(tu.monto_inicial), 24000);
    assert.equal(tu.fondo_sin_contar, false);
    assert.equal(tu.abierto_solo, true);
    await t.falla(() => t.q(`select public.corregir_fondo($1, -1)`, [r.turno_id]), /negativo/);
  });
});

test("con la caja a mano (abrir_sola apagado), abrir sola no abre nada y lo dice", async () => {
  await t.q(`savepoint m`);
  await t.q(`update public.configuracion_caja set abrir_sola = false where gimnasio_id = $1`, [t.g]);
  await t.comoUsuario(rec, async () => {
    const [{ r }] = await t.q(`select public.abrir_caja_sola($1) as r`, [t.sede]);
    assert.equal(r.turno_id, null);
    assert.match(r.motivo, /a mano/);
  });
  await t.q(`rollback to savepoint m`);
});

test("abrir sola sin caja libre: dice por qué, sin error", async () => {
  // La única caja la tiene la recepción (la de la prueba anterior se revirtió: se abre acá de nuevo, como admin).
  await t.q(`savepoint s`);
  await t.q(`insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, monto_inicial) values ($1,$2,$3,0)`, [t.g, caja, recId]);
  await t.comoUsuario(due, async () => {
    const [{ r }] = await t.q(`select public.abrir_caja_sola($1) as r`, [t.sede]);
    assert.equal(r.turno_id, null);
    assert.match(r.motivo, /caja libre/);
  });
  await t.q(`rollback to savepoint s`);
});

test("registro de movimientos: aperturas y cierres con quién; filtro por qué", async () => {
  await t.comoUsuario(due, async () => {
    const [{ r }] = await t.q(`select public.registro_caja($1, (now() - interval '3 days')::date, (now() + interval '1 day')::date) as r`, [t.g]);
    assert.ok(r.some((m) => m.que === "cierre" && m.estado === "sin_contar" && Number(m.monto) === 25000), "el cierre sin contar con lo esperado");
    assert.ok(r.some((m) => m.que === "apertura" && m.quien === "Dueña"));
    const [{ r: solo }] = await t.q(`select public.registro_caja($1, (now() - interval '3 days')::date, (now() + interval '1 day')::date, 'cierre') as r`, [t.g]);
    assert.ok(solo.length >= 3 && solo.every((m) => m.que === "cierre"));
  });
});

test("permisos en negativo: otro gimnasio y un rol sin permiso dan error, nunca vacío", async () => {
  await t.comoUsuario(ajeno, async () => {
    await t.falla(() => t.q(`select public.abrir_caja_sola($1)`, [t.sede]), /permiso|acceso/i);
    await t.falla(() => t.q(`select public.registro_caja($1, current_date, current_date)`, [t.g]), /permiso|acceso/i);
  });
  await t.comoUsuario(profe, async () => {
    await t.falla(() => t.q(`select public.abrir_caja_sola($1)`, [t.sede]), /permiso|acceso/i);
    await t.falla(() => t.q(`select public.registro_caja($1, current_date, current_date)`, [t.g]), /permiso|acceso/i);
  });
  await t.comoUsuario(rec, async () => {
    await t.falla(() => t.q(`select public.registro_caja($1, current_date, current_date)`, [t.g]), /permiso|acceso/i);
  });
  await t.falla(() => t.q(`set local role authenticated; select privado.fondo_sugerido(gen_random_uuid())`), /permission denied|permiso/i);
});
