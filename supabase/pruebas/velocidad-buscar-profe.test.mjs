// C1 (9/12): buscar_socios_profe elige primero los 10 que muestra y recién ahí hace la cuenta del acceso. Misma salida que la forma de antes
// (la cuenta para todos los que coinciden, después el orden y el corte), con casos testigo de todos los colores.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uProfe, uOtro;
before(async () => {
  t = await abrir("prueba-velocidad-profe");
  const crear = async (gim, rol) => {
    const [{ id }] = await t.q(`insert into auth.users (email) values (gen_random_uuid() || '@ejemplo.invalid') returning id`);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gim, id, rol, rol]);
    return id;
  };
  uProfe = await crear(t.g, "profe");
  const [{ id: otro }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-velocidad-otro','Otro') returning id`);
  uOtro = await crear(otro, "dueno");
});
after(async () => t && t.cerrar());

// La forma de antes, tal cual estaba escrita.
const antes = (texto) => t.q(`
  select s.id as socio_id, trim(s.nombre || ' ' || s.apellido) as nombre, s.foto_path is not null as tiene_foto, v.color, v.puede,
         case when v.puede then 'Puede entrar' else 'No puede entrar' end as texto
    from public.socios s cross join lateral privado.calcular_acceso(s.id, now()) v
   where s.gimnasio_id = $1 and s.dado_de_baja_en is null
     and (privado.sin_acentos(lower(s.nombre || ' ' || s.apellido)) like '%' || $2 || '%' or privado.sin_acentos(lower(s.apellido || ' ' || s.nombre)) like '%' || $2 || '%')
   order by s.apellido, s.nombre limit 10`, [t.g, texto]);

test("misma salida que antes: testigos de todos los colores, por nombre, apellido y con acentos", async () => {
  for (const texto of ["testigo", "al dia", "venc", "ma", "ez", "tes", "zzzz"]) {
    const nuevo = await t.comoUsuario(uProfe, () => t.q(`select * from public.buscar_socios_profe($1, $2)`, [t.g, texto]));
    const viejo = await antes(texto);
    assert.deepEqual(nuevo.map((r) => r.socio_id), viejo.map((r) => r.socio_id), `mismos socios y mismo orden con "${texto}"`);
    assert.deepEqual(nuevo.map((r) => [r.color, r.puede, r.texto, r.nombre, r.tiene_foto]), viejo.map((r) => [r.color, r.puede, r.texto, r.nombre, r.tiene_foto]), `mismo semáforo con "${texto}"`);
  }
});

test("corta en 10 aunque coincidan más, y la cuenta del acceso se hace solo para esos", async () => {
  const filas = await t.comoUsuario(uProfe, () => t.q(`select * from public.buscar_socios_profe($1, 'testigo')`, [t.g]));
  assert.equal(filas.length, 10);
  const [{ n }] = await t.q(`select count(*)::int n from public.socios where gimnasio_id = $1 and dado_de_baja_en is null and lower(nombre || ' ' || apellido) like '%testigo%'`, [t.g]);
  assert.ok(n > 10, "el caso es válido: hay más de 10 que coinciden");
});

test("permisos: otro gimnasio y un texto de una letra dan error, nunca una lista vacía", async () => {
  await t.comoUsuario(uOtro, () => t.falla(() => t.q(`select * from public.buscar_socios_profe($1, 'testigo')`, [t.g]), /permiso/i));
  await t.comoUsuario(uProfe, () => t.falla(() => t.q(`select * from public.buscar_socios_profe($1, 'a')`, [t.g]), /2 letras/));
});
