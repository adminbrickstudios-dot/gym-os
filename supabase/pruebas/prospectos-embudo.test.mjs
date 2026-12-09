// Vuelta 2 (8/12): el embudo de interesados. El estado sale de los hechos; permisos en negativo; llave; lista y Para hacer hoy.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, otro, dueno, recep, profe, ajeno;
const usuario = async (gim, rol) => {
  const [{ id }] = await t.q(`insert into auth.users (email) values (gen_random_uuid() || '@ejemplo.invalid') returning id`);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gim, id, rol, rol]);
  return id;
};
const llave = (activa) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'prospectos_embudo',$2,now(),now())
  on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [t.g, activa]);
const crear = (u, args) => t.comoUsuario(u, async () => (await t.q(`select public.crear_prospecto($1,$2,$3,null,$4) id`, [t.g, ...args]))[0].id);
// comoUsuario revierte lo escrito: para que quede, se escribe con el claim puesto y sin cambiar de rol.
const comoDueno = async (sql, params) => {
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: dueno, role: "authenticated" })]);
  return t.q(sql, params);
};
const nuevo = async (nombre, tel, origen = "instagram") => (await comoDueno(`select public.crear_prospecto($1,$2,$3,null,$4) id`, [t.g, nombre, tel, origen]))[0].id;
const anotar = (id, paso, motivo = null) => comoDueno(`select public.anotar_prospecto($1,$2,$3,$4) e`, [t.g, id, paso, motivo]).then((r) => r[0].e);
const lista = async () => (await comoDueno(`select public.prospectos_panel($1) j`, [t.g]))[0].j;
const hoy = async () => (await comoDueno(`select public.para_hacer_hoy($1) j`, [t.g]))[0].j.find((x) => x.clave === "escribir_interesados");

before(async () => {
  t = await abrir("prueba-prospectos-embudo");
  dueno = await usuario(t.g, "dueno");
  recep = await usuario(t.g, "recepcion");
  profe = await usuario(t.g, "profe");
  [{ id: otro }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-prospectos-otro','Otro') returning id`);
  ajeno = await usuario(otro, "dueno");
});
after(async () => t && t.cerrar());

test("sin la llave: la lista es la de antes y lo nuevo da error", async () => {
  const id = await nuevo("Ana Uno", "387 555 0001");
  const [p] = await lista();
  assert.equal(p.estado, "nuevo");
  assert.ok(!("escribir_hoy" in p) && !("motivo" in p));
  assert.equal(await hoy(), undefined);
  await t.falla(() => anotar(id, "contactado"));
  await t.falla(() => comoDueno(`select public.prospectos_embudo($1, current_date - 7, current_date)`, [t.g]));
});

test("el estado sale de los hechos: contactado, vino, seguimiento, no le interesa, volver", async () => {
  await llave(true);
  const [{ id }] = await t.q(`select id from public.prospectos where gimnasio_id = $1`, [t.g]);
  assert.equal(await anotar(id, "contactado"), "contactado");
  assert.equal(await anotar(id, "contactado"), "contactado"); // dos toques: un solo hecho
  assert.equal((await t.q(`select count(*)::int n from public.prospectos_eventos where prospecto_id=$1 and tipo='contactado'`, [id]))[0].n, 1);
  assert.equal(await anotar(id, "vino"), "vino");
  assert.equal(await anotar(id, "respondio"), "vino");
  await t.falla(() => anotar(id, "no_interesa"), /Elegí por qué/);
  assert.equal(await anotar(id, "no_interesa", "precio"), "no");
  assert.equal((await lista()).find((p) => p.id === id).motivo, "precio");
  assert.equal(await anotar(id, "volver"), "nuevo");
  assert.equal((await t.q(`select estado from public.prospectos where id=$1`, [id]))[0].estado, "nuevo");
});

test("lo que cambian las funciones de antes también deja su hecho; ser socio no se deshace", async () => {
  const id = await nuevo("Beto Dos", "387 555 0002", "recepcion");
  await t.q(`update public.prospectos set estado = 'socio' where id = $1`, [id]); // como lo hace el alta (prospecto_es_socio)
  assert.equal((await t.q(`select privado.prospecto_estado($1) e`, [id]))[0].e, "socio");
  await t.falla(() => anotar(id, "no_interesa", "otro"), /Ya es socio/);
});

test("a quién escribirle hoy: los nuevos, y los que vinieron hace 2 días sin anotarse", async () => {
  const id = await nuevo("Carla Tres", "387 555 0003", "anuncio");
  await anotar(id, "vino");
  const de = async () => (await lista()).find((p) => p.id === id).escribir_hoy;
  assert.equal(await de(), null);
  await t.q(`update public.prospectos_eventos set momento = momento - interval '3 days' where prospecto_id = $1`, [id]);
  assert.equal(await de(), "Vino a probar y no se anotó");
  assert.match((await hoy()).texto, /Carla/);
  await anotar(id, "contactado");
  assert.equal(await de(), null);
});

test("el embudo cuenta hasta dónde llegó cada uno, por origen y por motivo", async () => {
  const id = await nuevo("Dana Cuatro", "387 555 0004");
  await anotar(id, "no_interesa", "horarios");
  const [{ j }] = await comoDueno(`select public.prospectos_embudo($1, (now() - interval '30 days')::date, (now() + interval '1 day')::date) j`, [t.g]);
  assert.deepEqual([j.llegaron, j.hablamos, j.vinieron, j.socios], [4, 3, 3, 1]);
  assert.equal(j.por_origen.reduce((a, o) => a + o.llegaron, 0), 4);
  assert.ok(j.no_vinieron.some((m) => m.motivo === "horarios" && m.cantidad === 1));
});

test("permisos: el profe y otro gimnasio dan error; la recepción puede", async () => {
  const [{ id }] = await t.q(`select id from public.prospectos where gimnasio_id = $1 and nombre like 'Dana%'`, [t.g]);
  for (const u of [profe, ajeno]) {
    for (const [sql, p] of [
      [`select public.prospectos_panel($1)`, [t.g]],
      [`select public.prospectos_embudo($1, current_date - 7, current_date)`, [t.g]],
      [`select public.anotar_prospecto($1,$2,'volver')`, [t.g, id]],
      [`select public.crear_prospecto($1,'Intruso','387 555 0099')`, [t.g]],
    ]) await t.falla(() => t.comoUsuario(u, () => t.q(sql, p)));
    assert.equal((await t.comoUsuario(u, () => t.q(`select count(*)::int n from public.prospectos_eventos where gimnasio_id=$1`, [t.g])))[0].n, 0);
  }
  await t.falla(() => t.comoUsuario(recep, () => t.q(`insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo) values ($1,$2,'vino')`, [t.g, id])), /permission denied/);
  assert.equal((await t.comoUsuario(recep, () => t.q(`select public.anotar_prospecto($1,$2,'volver') e`, [t.g, id])))[0].e, "nuevo");
  assert.ok(await crear(recep, ["Eva Cinco", "387 555 0005", "whatsapp"]));
});

test("la página guarda utm y cómo nos conoció, solo con la llave", async () => {
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,'embudo.ejemplo.invalid','propio')`, [t.g]);
  await t.q(`update public.landing_gimnasio set publicada = true where gimnasio_id = $1`, [t.g]);
  const pedir = (tel, fuente, campana, como) => t.q(`select public.quiero_probar('embudo.ejemplo.invalid','Web',$1,null,null,$2,$3,$4)`, [tel, fuente, campana, como]);
  const de = async (fin) => (await t.q(`select origen, campana, utm_source, como_conociste from public.prospectos where gimnasio_id=$1 and telefono like '%' || $2`, [t.g, fin]))[0];
  await pedir("387 555 0101", "instagram", "verano", "amigo");
  assert.deepEqual(await de("0101"), { origen: "anuncio", campana: "verano", utm_source: "instagram", como_conociste: "amigo" });
  await pedir("387 555 0102", null, null, "facebook");
  assert.equal((await de("0102")).origen, "facebook");
  await llave(false);
  await pedir("387 555 0103", "instagram", "verano", "otro");
  assert.deepEqual(await de("0103"), { origen: "pagina", campana: null, utm_source: null, como_conociste: null });
});
