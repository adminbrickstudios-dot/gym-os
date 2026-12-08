// Permisos (7/12) · R1 pagos para la recepción, R2 el profe suma a quien vino, R3 aviso sin celular, R4 mis datos sin campos internos.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

const HOY = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
let t, dueno, recepcion, profe, profeId, otroProfe, ajeno, clase;
before(async () => {
  t = await abrir("prueba-permisos-r", HOY);
  const crear = async (rol, g = t.g) => {
    const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    const [{ id: eq }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [g, id, rol, rol]);
    return { id, eq };
  };
  dueno = (await crear("dueno")).id; recepcion = (await crear("recepcion")).id;
  const p = await crear("profe"); profe = p.id; profeId = p.eq; otroProfe = (await crear("profe")).id;
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-permisos-r2', 'Otro') returning id`);
  ajeno = (await crear("dueno", g2)).id;
  const [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1, 'Funcional R') returning id`, [t.g]);
  [{ id: clase }] = await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, profe_id) values ($1,$2,$3, now() - interval '10 minutes', now() + interval '50 minutes', $4) returning id`, [t.g, t.sede, act, profeId]);
});
after(async () => t && t.cerrar());

test("R1: la recepción ve los pagos en la ficha; la profe y otro gimnasio no ven la ficha", async () => {
  await t.comoUsuario(recepcion, async () => {
    const [{ f }] = await t.q(`select public.ficha_socio($1) f`, [t.ctx.socios.al_dia]);
    assert.ok(Array.isArray(f.pagos), "los pagos vienen");
  });
  for (const u of [profe, ajeno]) await t.comoUsuario(u, async () => { await t.falla(() => t.q(`select public.ficha_socio($1)`, [t.ctx.socios.al_dia]), /permiso/i); });
});

test("R2: el profe busca y le da presente a quien vino sin reservar, solo en sus clases", async () => {
  await t.comoUsuario(profe, async () => {
    const l = await t.q(`select * from public.buscar_socios_profe($1, 'al día')`, [t.g]);
    assert.ok(l.some((s) => s.socio_id === t.ctx.socios.al_dia));
    await t.q(`select public.tomar_asistencia($1, $2)`, [clase, t.ctx.socios.al_dia]);
    const lista = await t.q(`select * from public.lista_clase($1)`, [clase]);
    assert.ok(lista.some((s) => s.socio_id === t.ctx.socios.al_dia && s.presente));
  });
  await t.comoUsuario(otroProfe, async () => { await t.falla(() => t.q(`select public.tomar_asistencia($1, $2)`, [clase, t.ctx.socios.al_dia]), /tus clases/); });
  await t.comoUsuario(ajeno, async () => { await t.falla(() => t.q(`select * from public.buscar_socios_profe($1, 'al')`, [t.g]), /permiso/i); });
});

test("R3: sin celulares a la vista no queda un aviso mandado; con celular, se cuenta", async () => {
  await t.q(`update public.configuracion_gimnasio set profe_ve_telefono = false where gimnasio_id = $1`, [t.g]);
  const cuantos = async () => (await t.q(`select count(*)::int n, coalesce(sum(personas), 0)::int p from public.avisos_clase where clase_id = $1`, [clase]))[0];
  await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada') on conflict do nothing`, [t.g, clase, t.ctx.socios.por_vencer]);
  await t.comoUsuario(profe, async () => {
    const [{ r }] = await t.q(`select public.avisar_clase($1, 'Hola {nombre}') r`, [clase]);
    assert.ok(r.mensajes.length > 0, "la lista igual viene, para saber a quiénes");
    assert.equal(r.aviso_id, null);
  });
  assert.deepEqual(await cuantos(), { n: 0, p: 0 });
  await t.q(`update public.socios set telefono = '+5490000999111' where id = $1`, [t.ctx.socios.por_vencer]);
  await t.comoUsuario(dueno, async () => {
    const [{ r }] = await t.q(`select public.avisar_clase($1, 'Hola {nombre}') r`, [clase]);
    assert.ok(r.aviso_id);
    const [fila] = await t.q(`select personas from public.avisos_clase where id = $1`, [r.aviso_id]);
    assert.equal(fila.personas, r.mensajes.filter((m) => m.telefono).length);
  });
});

test("R4: mis datos no trae anotaciones ni identificadores internos; otro no los baja", async () => {
  const [{ id: u }] = await t.q(`insert into auth.users (email) values ('socio-r4@ejemplo.invalid') returning id`);
  await t.q(`update public.socios set usuario_id = $2, notas = 'nota interna', no_escribirle_en = now(), no_escribirle_motivo = 'motivo interno', telefono = '+5490000999222' where id = $1`, [t.ctx.socios.al_dia, u]);
  await t.comoUsuario(u, async () => {
    const [{ d }] = await t.q(`select public.mis_datos($1) d`, [t.ctx.socios.al_dia]);
    const texto = JSON.stringify(d);
    for (const prohibido of ["nota interna", "motivo interno", "actualizado_por", "creado_por", "gimnasio_id", "usuario_id", "importacion_id", "socio_id", "cubierto_hasta"]) assert.ok(!texto.includes(prohibido), prohibido);
    assert.equal(d.socio.telefono, "+5490000999222");
    assert.ok(d.membresias[0].plan);
  });
  await t.comoUsuario(ajeno, async () => { await t.falla(() => t.q(`select public.mis_datos($1)`, [t.ctx.socios.al_dia]), /permiso/i); });
});
