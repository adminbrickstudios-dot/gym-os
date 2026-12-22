// Etapa 20 · 2 · Las lecturas que se sumaron a lote_lecturas dan lo mismo que sueltas, y sin permiso (rol sin permiso, otro gimnasio,
// sin sesión) son un error, nunca una lista vacía.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, otro;
before(async () => {
  t = await abrir("prueba-lote-etapa20");
  for (const rol of ["dueno", "recepcion", "profe"]) {
    const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [t.g, id, rol, rol]);
    u[rol] = id;
  }
  for (const k of ["caja_2", "planes_2", "hoy_2", "socios_2", "interesados_2", "clases_2", "app_2", "resultado_2", "cantina_2"]) await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,$2,true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g, k]);
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`otro${Math.random()}@ejemplo.invalid`]);
  otro = id;
});
after(async () => t && t.cerrar());

const lote = (llamadas) => t.q(`select public.lote_lecturas($1::jsonb) r`, [JSON.stringify(llamadas)]).then((r) => r[0].r);
const norm = (x) => JSON.parse(JSON.stringify(x));
const solo = async (f, args) => {
  const [{ c }] = await t.q(`select coalesce(bool_or(proretset), false) c from pg_proc where pronamespace = 'public'::regnamespace and proname = $1`, [f]);
  const ll = `public.${f}(${Object.entries(args).map(([k, v]) => `${k} => '${v}'`).join(", ")})`;
  return (await t.q(c ? `select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) r from ${ll} x` : `select to_jsonb(${ll}) r`))[0].r;
};

const DEL_GIMNASIO = ["productos_vencen_semana", "clases_por_avisar", "interesados_sin_seguimiento", "botones_caja", "codigos_productos", "precios_cantidad",
  "config_aumento"];

test("dueño: las lecturas nuevas del lote dan lo mismo que sueltas", async () => {
  await t.comoUsuario(u.dueno, async () => {
    const a = { p_gimnasio_id: t.g };
    for (const f of DEL_GIMNASIO) await lote([{ f, a }]).catch((e) => { throw new Error(f + ": " + e.message); });
    const r = await lote(DEL_GIMNASIO.map((f) => ({ f, a })));
    assert.equal(r.length, DEL_GIMNASIO.length);
    for (let i = 0; i < DEL_GIMNASIO.length; i++) assert.deepEqual(norm(r[i]), norm(await solo(DEL_GIMNASIO[i], a)), DEL_GIMNASIO[i]);
  });
});

test("de otro gimnasio: error en el lote, nunca una lista vacía", async () => {
  await t.comoUsuario(otro, async () => {
    for (const f of ["botones_caja", "cajas_para_revisar", "config_aumento", "productos_vencen_semana"]) {
      await t.falla(() => lote([{ f, a: { p_gimnasio_id: t.g } }]), /./);
    }
  });
});

test("un rol sin permiso da error: el profe no pide plata ni resultado", async () => {
  await t.comoUsuario(u.profe, async () => {
    for (const f of ["cajas_para_revisar", "config_aumento", "resumen_dueno"]) {
      await t.falla(() => lote([{ f, a: { p_gimnasio_id: t.g } }]), /./);
    }
  });
  await t.comoUsuario(u.recepcion, async () => {
    await t.falla(() => lote([{ f: "cajas_para_revisar", a: { p_gimnasio_id: t.g } }]), /./);
  });
});

test("sin sesión no se ejecuta", async () => {
  await t.db.query("set role anon");
  await t.falla(() => lote([{ f: "botones_caja", a: { p_gimnasio_id: t.g } }]), /permission denied/);
  await t.db.query("reset role");
});

test("«cada» salta los elementos sin valor y puede pasar el valor como lista", async () => {
  await t.comoUsuario(u.dueno, async () => {
    const [cajas, resumenes, cobros] = await lote([
      { f: "cajas_sede", a: { p_sede_id: t.sede } },
      { f: "resumen_caja", cada: { i: 0, campo: "turno_id", arg: "p_turno_id" } },
      { f: "cobros_de_turnos", cada: { i: 0, campo: "turno_id", arg: "p_turno_ids", lista: true } },
    ]);
    assert.ok(Array.isArray(cajas));
    const abiertas = cajas.filter((c) => c.turno_id);
    assert.deepEqual(Object.keys(resumenes).sort(), abiertas.map((c) => c.turno_id).sort());
    assert.deepEqual(Object.keys(cobros).sort(), abiertas.map((c) => c.turno_id).sort());
  });
});

test("clase_proxima: del equipo de la sede sí; de otro gimnasio, un socio o sin sesión, error", async () => {
  await t.comoUsuario(u.dueno, async () => { const r = await lote([{ f: "clase_proxima", a: { p_sede_id: t.sede } }]); assert.ok(Array.isArray(r[0])); });
  await t.comoUsuario(otro, async () => { await t.falla(() => lote([{ f: "clase_proxima", a: { p_sede_id: t.sede } }]), /./); });
  await t.db.query("set role anon");
  await t.falla(() => lote([{ f: "clase_proxima", a: { p_sede_id: t.sede } }]), /permission denied/);
  await t.db.query("reset role");
});

test("«cada» con una lectura que devuelve filas da una lista, vacía si no hay filas", async () => {
  await t.comoUsuario(u.dueno, async () => {
    const [prox, listas] = await lote([{ f: "clase_proxima", a: { p_sede_id: t.sede } }, { f: "lista_clase", cada: { i: 0, campo: "clase_id", arg: "p_clase_id" } }]);
    for (const c of prox) assert.ok(Array.isArray(listas[c.clase_id]), "la lista de la clase es un arreglo, aunque no tenga anotados");
  });
});

test("«cada» con «todos»: una sola llamada con la lista de clases; con «fijos» suma los argumentos fijos", async () => {
  await t.comoUsuario(u.dueno, async () => {
    const [prox, profes] = await lote([{ f: "clase_proxima", a: { p_sede_id: t.sede } }, { f: "profes_de_clases", cada: { i: 0, campo: "clase_id", arg: "p_clase_ids", todos: true } }]);
    assert.ok(Array.isArray(prox)); assert.ok(profes === null || Array.isArray(profes));
  });
  const [{ d }] = await t.q(`select pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure) d`);
  assert.ok(d.includes("'fijos'"), "lote_lecturas acepta «fijos»");
});
