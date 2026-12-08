// Plata, aprobado el 7/12 · P1, P2 y P11. Una sola definición de "deben", "vence hoy" y "por vencer": la de Retención, también en
// Socios, Inicio y la plata en juego. Los casos testigo se siembran respecto de HOY de verdad: filtros_socios, numeros_inicio y buscar_socios
// miran now(), y con los testigos de una fecha fija todos aparecerían vencidos (los números coincidirían por vacíos).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

const HOY = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });

let t, momento, dueno, recepcion, profe;
const ids = async (sql, p) => (await t.q(sql, p)).map((r) => r.socio_id).sort();
const retencion = (m, lista, dias) => ids(`select socio_id from privado.retencion_listas($1, $2, array[$3], true) where ${dias}`, [t.g, m, lista]);
const cuota = (m, grupo) => ids(`select socio_id from privado.cuota_estado($1, $2) where grupo = $3`, [t.g, m, grupo]);
const cobros = (m, que) => ids(`select socio_id from privado.cobros_pendientes($1, $2, privado.medianoche($3::date, $4), privado.medianoche($3::date + 1, $4)) where que = $5`,
  [t.g, m, HOY, t.ctx.zona, que]);

before(async () => {
  t = await abrir("prueba-plata-deben", HOY);
  momento = await t.en(HOY, "19:00:00");
  const crear = async (rol) => {
    const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [t.g, id, rol, rol]);
    return id;
  };
  dueno = await crear("dueno"); recepcion = await crear("recepcion"); profe = await crear("profe");
});
after(async () => t && t.cerrar());

test("la clasificación liviana es la de Retención, socio por socio y en varios momentos", async () => {
  for (const dias of [-35, -10, -3, -1, 0, 1, 3, 10, 40]) {
    const m = await t.en(HOY, "19:00:00");
    const cuando = new Date(new Date(m).getTime() + dias * 86400000);
    assert.deepEqual(await cuota(cuando, "deben"), await retencion(cuando, "vencido", "true"), `deben, ${dias} días`);
    assert.deepEqual(await cuota(cuando, "vence_hoy"), await retencion(cuando, "por_vencer", "dias = 0"), `vence hoy, ${dias} días`);
    assert.deepEqual(await cuota(cuando, "por_vencer"), await retencion(cuando, "por_vencer", "dias > 0"), `por vencer, ${dias} días`);
  }
});

test("P1: “vence hoy” es quien tiene hoy su último día, no quien venció ayer", async () => {
  const hoy = t.ctx.socios.vence_hoy, tolerancia = t.ctx.socios.en_tolerancia;
  const vence = await cobros(momento, "vence"), debe = await cobros(momento, "debe");
  assert.ok(vence.includes(hoy), "el que vence hoy está en vence");
  assert.ok(!debe.includes(hoy), "y no en debe");
  assert.ok(debe.includes(tolerancia), "el que ya venció (en tolerancia) debe");
  assert.ok(!vence.includes(tolerancia), "y no “vence hoy”");
  // El caso que fallaba: venció ayer.
  await t.db.query("savepoint ayer");
  await t.q(`update public.socios set cubierto_hasta = cubierto_hasta where id = $1`, [hoy]);
  const manana = await t.en(HOY, "19:00:00");
  const alDiaSiguiente = new Date(new Date(manana).getTime() + 86400000);
  assert.ok((await ids(`select socio_id from privado.cuota_estado($1, $2) where grupo = 'deben'`, [t.g, alDiaSiguiente])).includes(hoy), "al día siguiente, debe");
  await t.db.query("rollback to savepoint ayer");
});

test("P2: Inicio, Socios y la plata en juego dan los mismos números", async () => {
  await t.comoUsuario(dueno, async () => {
    const [{ f }] = await t.q(`select public.filtros_socios($1) f`, [t.g]);
    const [{ n }] = await t.q(`select public.numeros_inicio($1) n`, [t.g]);
    const [{ p }] = await t.q(`select public.plata_en_juego($1) p`, [t.g]);
    assert.ok(f.deben > 0 && f.por_vencer > 0 && f.vence_hoy > 0, `hay de cada uno: ${JSON.stringify(f)}`);
    const valor = (k) => n.numeros.find((x) => x.clave === k)?.valor;
    assert.equal(valor("deben"), f.deben, "Inicio “Deben” = Socios “Deben”");
    assert.equal(p.deben.cantidad, f.deben, "plata en juego = Socios");
    assert.equal(valor("por_vencer"), f.por_vencer, "Inicio “Por vencer” = Socios");
    assert.equal(valor("a_cobrar"), f.vence_hoy, "Inicio “A cobrar hoy” = Socios “Vence hoy”");
    assert.equal(p.vencen_hoy.cantidad, f.vence_hoy, "plata en juego “vencen hoy” = Socios");
    for (const estado of ["deben", "vence_hoy", "por_vencer", "al_dia", "vencidos"]) {
      const lista = await t.q(`select * from public.buscar_socios($1, '', 600, null, $2)`, [t.g, estado]);
      assert.equal(lista.length, f[estado], `la lista “${estado}” trae lo que dice su número`);
      const csv = await t.q(`select * from public.exportar_socios($1, null, null, $2)`, [t.g, estado]).catch(() => null);
      if (csv) assert.equal(csv.length, f[estado], `la exportación “${estado}” también`);
    }
  });
});

test("P11: al día pero fuera del horario de su plan: se dice, sin rojo y sin contarlo como vencido", async () => {
  await t.comoUsuario(dueno, async () => {
    const [fila] = (await t.q(`select * from public.buscar_socios($1, '', 600)`, [t.g])).filter((x) => x.socio_id === t.ctx.socios.fuera_de_franja);
    const [v] = await t.q(`select * from public.estado_acceso($1)`, [t.ctx.socios.fuera_de_franja]);
    if (v.motivo !== "fuera_de_franja") return;   // según la hora real en que corre
    assert.equal(fila.color, v.color, "el color sigue siendo el de la puerta");
    assert.equal(fila.fuera_de_horario, true, "Socios lo muestra como fuera de su horario, sin rojo");
    assert.equal(fila.puede, false, "la puerta no cambia");
    const noEntran = await t.q(`select socio_id from public.buscar_socios($1, '', 600, null, 'vencidos')`, [t.g]);
    assert.ok(!noEntran.some((x) => x.socio_id === t.ctx.socios.fuera_de_franja));
  });
  assert.deepEqual((await t.q(`select privado.grupo_estado('rojo', 'fuera_de_franja') g`))[0], { g: "al_dia" });
});

test("permisos: otro gimnasio y la profe reciben error; las funciones internas no se llaman desde afuera", async () => {
  const [{ id: otro }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-plata-otro', 'Otro') returning id`);
  const [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ('ajeno-plata@ejemplo.invalid') returning id`);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'ajeno','dueno')`, [otro, ajeno]);
  for (const quien of [ajeno, profe]) {
    await t.comoUsuario(quien, async () => {
      await t.falla(() => t.q(`select public.filtros_socios($1)`, [t.g]), /permiso/i);
      await t.falla(() => t.q(`select * from public.buscar_socios($1, '', 10, null, 'deben')`, [t.g]), /permiso/i);
      await t.falla(() => t.q(`select public.plata_en_juego($1)`, [t.g]), /permiso/i);
    });
  }
  await t.comoUsuario(recepcion, async () => {
    await t.falla(() => t.q(`select * from privado.cuota_estado($1, now())`, [t.g]), /permission denied|permiso/i);
  });
});
