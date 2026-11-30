// 0d (29/11) · "Nuevos (30 días)" cuenta la fecha de alta real: un importado sin fecha de alta en el Excel NO es nuevo (en Temple daba 175,
// igual que Todos); con fecha, cuenta si cae en los últimos 30 días. Los demás socios, por su alta como siempre.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, recepcion, ajeno, profe;
const sello = Math.random().toString(36).slice(2, 8);
before(async () => {
  t = await abrir("prueba-nuevos");
  [{ id: recepcion }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`rec-${sello}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Rece','recepcion')`, [t.g, recepcion]);
  [{ id: profe }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`profe-${sello}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Profe','profe')`, [t.g, profe]);
  [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`ajeno-${sello}@ejemplo.invalid`]);
  const [{ id: otro }] = await t.q(`insert into public.gimnasios (nombre, slug) values ('Otro', $1) returning id`, [`otro-${sello}`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Ajeno','dueno')`, [otro, ajeno]);
  const zona = (await t.q(`select zona_horaria z from public.gimnasios where id = $1`, [t.g]))[0].z;
  const socio = (apellido, origen, creado) => t.q(`insert into public.socios (gimnasio_id, nombre, apellido, origen, creado_en) values ($1, 'Nuevo', $2, $3, ${creado})`, [t.g, `${apellido}${sello}`, origen]);
  await socio("Mostrador", "manual", "now()");
  await socio("ImportadoSinFecha", "importacion", "now()");
  await socio("ImportadoReciente", "importacion", `privado.medianoche((now() at time zone '${zona}')::date - 5, '${zona}')`);
  await socio("ImportadoViejo", "importacion", `privado.medianoche((now() at time zone '${zona}')::date - 60, '${zona}')`);
});
after(async () => t && t.cerrar());

test("nuevos: cuenta el alta real; un importado sin fecha no es nuevo", async () => {
  await t.comoUsuario(recepcion, async () => {
    const filas = await t.q(`select * from public.buscar_socios($1, $2, 100, null, 'nuevos')`, [t.g, sello]);
    // buscar_socios devuelve el nombre completo ("Nuevo Mostrador…"): se mira qué apellidos de esta prueba aparecen.
    const textos = filas.map((x) => JSON.stringify(x)).join(" ");
    const apellidos = ["Mostrador", "ImportadoSinFecha", "ImportadoReciente", "ImportadoViejo"].filter((a) => textos.includes(`${a}${sello}`));
    assert.deepEqual(apellidos, ["Mostrador", "ImportadoReciente"], "nuevos: el de mostrador y el importado con alta de hace 5 días");
    const [{ f }] = await t.q(`select public.filtros_socios($1) as f`, [t.g]);
    const todos = await t.q(`select * from public.buscar_socios($1, '', 100, null, 'nuevos')`, [t.g]);
    assert.equal(todos.length, Math.min(f.nuevos, 100), "la cuenta de Nuevos y la lista coinciden");
    assert.ok(f.nuevos < f.todos || f.todos <= 2, "Nuevos ya no es igual a Todos");
  });
});

test("permisos en negativo: otro gimnasio y un rol sin Socios dan error, nunca una lista vacía", async () => {
  await t.comoUsuario(ajeno, async () => {
    await t.falla(() => t.q(`select * from public.buscar_socios($1, '', 10, null, 'nuevos')`, [t.g]), /permiso|acceso/i);
    await t.falla(() => t.q(`select public.filtros_socios($1)`, [t.g]), /permiso|acceso/i);
  });
  await t.comoUsuario(profe, async () => {
    await t.falla(() => t.q(`select public.filtros_socios($1)`, [t.g]), /permiso|acceso/i);
  });
  await t.falla(() => t.q(`set local role authenticated; select privado.alta_reciente(gen_random_uuid(), now())`), /permission denied|permiso/i);
});
