// Rutinas (etapa 10): biblioteca de plantillas de Pase y objetivos del socio; llave, permisos, dos clubes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, socio, socio2, ej;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, nombre, rol]);
  return { id };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'rutinas_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);

before(async () => {
  t = await abrir("prueba-rutinas-2");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.profe = await persona("profe", "Profe"); u.rec = await persona("recepcion", "Rec");
  u.socio = await persona("recepcion", "x");   // se vuelve el usuario del socio de abajo
  await t.q(`delete from public.equipo where usuario_id = $1`, [u.socio.id]);
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  const mk = async (g, nom, tel, usuario) => (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,$2,$3,$4) returning id`, [g, nom, tel, usuario])).at(0).id;
  socio = await mk(t.g, "Ana Test", "+5438755511" + Math.floor(Math.random() * 90 + 10), u.socio.id);
  socio2 = await mk(g2, "Beto Otro", "+5438755522" + Math.floor(Math.random() * 90 + 10), null);
  [{ id: ej }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1, 'Press de banca TEST', 'pecho') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

test("sin la llave nada funciona; la recepción no trae plantillas", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.biblioteca_pase($1)`, [t.g]), /no está prendida/));
  await prender(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.biblioteca_pase($1)`, [t.g]), /Sin permiso/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.traer_plantilla_pase($1, 'principiante')`, [t.g]), /Sin permiso/));
});

test("biblioteca: se trae una plantilla con sus ejercicios, sin duplicar, y no cruza clubes", async () => {
  await prender(true);
  const lista = (await como(u.profe.id, () => t.q(`select public.biblioteca_pase($1) r`, [t.g])))[0].r;
  assert.ok(lista.length >= 5);
  assert.equal(lista.find((x) => x.clave === "fuerza5x5").dias, 2);
  const [{ r: rid }] = await como(u.duena.id, () => t.q(`select public.traer_plantilla_pase($1, 'fuerza5x5') r`, [t.g]));
  const items = await t.q(`select dia, orden, series, repeticiones from public.rutina_ejercicios where rutina_id = $1 order by dia, orden`, [rid]);
  assert.equal(items.length, 6); assert.deepEqual(items.map((x) => x.orden), [1, 2, 3, 1, 2, 3]);
  assert.equal((await t.q(`select count(*)::int c from public.ejercicios where gimnasio_id = $1 and lower(nombre) = 'sentadilla'`, [t.g]))[0].c, 1);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.traer_plantilla_pase($1, 'fuerza5x5')`, [t.g]), /Ya trajiste/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.traer_plantilla_pase($1, 'inventada')`, [t.g]), /no está en la biblioteca/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.traer_plantilla_pase($1, 'principiante')`, [g2]), /Sin permiso/));
  assert.equal((await t.q(`select count(*)::int c from public.rutinas where gimnasio_id = $1`, [g2]))[0].c, 0, "el otro club no recibió nada");
  assert.equal((await como(u.duena.id, () => t.q(`select public.biblioteca_pase($1) r`, [t.g])))[0].r.find((x) => x.clave === "fuerza5x5").ya_traida, true);
});

test("objetivos: el socio, el profe y el aislamiento entre clubes", async () => {
  await prender(true);
  // El socio se pone uno propio; el profe le pone otro y se ve quién.
  const [{ o: propio }] = await como(u.socio.id, () => t.q(`select public.crear_objetivo($1, 'texto', 'Correr 5 km sin parar') o`, [socio]));
  const [{ o: fuerza }] = await como(u.profe.id, () => t.q(`select public.crear_objetivo($1, 'fuerza', null, $2, 50) o`, [socio, ej]));
  await como(u.profe.id, () => t.q(`select public.crear_objetivo($1, 'asistencia', null, null, 3)`, [socio]));
  let lista = (await como(u.socio.id, () => t.q(`select public.objetivos_de_socio($1) r`, [socio])))[0].r;
  assert.equal(lista.length, 3);
  assert.equal(lista.find((x) => x.id === propio).puesto_por, null, "el propio no lo puso el profe");
  assert.equal(lista.find((x) => x.id === fuerza).puesto_por, "Profe");
  assert.equal(lista.find((x) => x.id === fuerza).cumplido, false);
  // Avance de fuerza y de asistencia.
  await t.q(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, anotado_por) values ($1,$2,$3,52.5,5,$4)`, [t.g, socio, ej, u.socio.id]);
  await t.q(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, anotado_por, anulado_en) values ($1,$2,$3,90,5,$4,now())`, [t.g, socio, ej, u.socio.id]);
  lista = (await como(u.socio.id, () => t.q(`select public.objetivos_de_socio($1) r`, [socio])))[0].r;
  const f = lista.find((x) => x.id === fuerza);
  assert.equal(Number(f.actual), 52.5, "el registro anulado no cuenta"); assert.equal(f.cumplido, true);
  assert.equal(Number(lista.find((x) => x.tipo === "asistencia").actual), 0);
  // Validaciones.
  await como(u.profe.id, () => t.falla(() => t.q(`select public.crear_objetivo($1, 'fuerza', null, null, 50)`, [socio]), /Elegí un ejercicio/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.crear_objetivo($1, 'asistencia', null, null, 9)`, [socio]), /1 a 7/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.crear_objetivo($1, 'texto', '  ')`, [socio]), /Escribí/));
  // Permisos: la recepción, la dueña del otro club y un socio ajeno no tocan nada.
  await como(u.rec.id, () => t.falla(() => t.q(`select public.objetivos_de_socio($1)`, [socio]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.objetivos_de_socio($1)`, [socio]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.crear_objetivo($1, 'texto', 'x')`, [socio]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.quitar_objetivo($1)`, [propio]), /Sin permiso/));
  await como(u.socio.id, () => t.falla(() => t.q(`select public.crear_objetivo($1, 'texto', 'x')`, [socio2]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.objetivos_socio`), /permission denied/));
  // Quitar: una sola vez.
  await como(u.socio.id, () => t.q(`select public.quitar_objetivo($1)`, [propio]));
  await como(u.socio.id, () => t.falla(() => t.q(`select public.quitar_objetivo($1)`, [propio]), /ya se quitó|no existe/));
  assert.equal((await como(u.socio.id, () => t.q(`select public.objetivos_de_socio($1) r`, [socio])))[0].r.length, 2);
  await prender(false);
  await como(u.socio.id, () => t.falla(() => t.q(`select public.objetivos_de_socio($1)`, [socio]), /no está prendida/));
});
