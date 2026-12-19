// Kiosco 2 (etapa 15 · C16): antirrebote de 2 minutos, QR firmado que vence, llave apagada = kiosco de siempre, otro gimnasio.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, dueno, socioUsuario, token, token2, g2, socioAjeno;
const llave = (si) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'kiosco_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [t.g, si]);
async function comoTablet(fn) {
  await t.q(`set local role anon`);
  await t.q(`select set_config('request.jwt.claims', '{"role":"anon"}', true)`);
  try { return await fn(); } finally { await t.q(`reset role`); }
}
const entrar = (tok, c) => comoTablet(async () => (await t.q(`select public.kiosco_entrar_2($1, $2) r`, [tok, c]))[0].r);
async function qr(momento) {
  await t.q(`set local role authenticated`);
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: socioUsuario, role: "authenticated" })]);
  try { return (await t.q(`select public.mi_qr($1, $2, $3) q`, [t.g, t.ctx.socios.al_dia, momento]))[0].q.codigo; } finally { await t.q(`reset role`); }
}
let tablet;
const sembrar = (seg, color = 'verde') => t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto, dispositivo_id) values ($1,$2,$3, now() - $4 * interval '1 second', 'kiosco', 'entro', $5, 'ok', 'ok', $6)`, [t.g, t.sede, t.ctx.socios.al_dia, seg, color, tablet]);
const anularTodo = () => t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [t.ctx.socios.al_dia]);
const hace = (seg) => t.q(`select (now() - $1 * interval '1 second')::text m`, [seg]).then((r) => r[0].m);

before(async () => {
  t = await abrir("prueba-kiosco-2");
  [{ id: dueno }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`d${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'D','dueno')`, [t.g, dueno]);
  [{ id: socioUsuario }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  await t.q(`update public.socios set usuario_id = $1, dni = '30111222' where id = $2`, [socioUsuario, t.ctx.socios.al_dia]);
  await t.q(`update public.configuracion_gimnasio set accesos_activos = array['recepcion','kiosco','qr_socio'] where gimnasio_id = $1`, [t.g]);
  await t.q(`set local role authenticated`);
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: dueno, role: "authenticated" })]);
  token = (await t.q(`select public.autorizar_tablet($1, $2, 'Puerta') r`, [t.g, t.sede]))[0].r.token;
  await t.q(`reset role`);
  tablet = (await t.q(`select id from public.dispositivos where gimnasio_id = $1 limit 1`, [t.g]))[0].id;
  // otro gimnasio con su tablet y su socio
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-kiosco-2-otro', 'Otro') returning id`);
  const [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'S2') returning id`, [g2]);
  [{ id: socioAjeno }] = await t.q(`insert into public.socios (gimnasio_id, nombre, dni) values ($1, 'Ajeno', '30999888') returning id`, [g2]);
  await t.q(`insert into public.configuracion_gimnasio (gimnasio_id, accesos_activos) values ($1, array['kiosco']) on conflict (gimnasio_id) do update set accesos_activos = array['kiosco']`, [g2]);
  const [{ id: d2 }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`d2${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'D2','dueno')`, [g2, d2]);
  await t.q(`set local role authenticated`);
  await t.q(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: d2, role: "authenticated" })]);
  token2 = (await t.q(`select public.autorizar_tablet($1, $2, 'Otra') r`, [g2, sede2]))[0].r.token;
  await t.q(`reset role`);
});
after(async () => t && t.cerrar());

test("antirrebote: el segundo toque en 2 minutos no anota otra entrada y dice «ya entraste hace…»", async () => {
  await llave(true);
  await anularTodo();
  await sembrar(5);                                  // entró hace 5 segundos por esta tablet
  const antes = (await t.q(`select count(*)::int n from public.ingresos where socio_id = $1 and anulado_en is null`, [t.ctx.socios.al_dia]))[0].n;
  const b = await entrar(token, "30.111.222");
  assert.equal(b.antirrebote, true, JSON.stringify(b)); assert.equal(b.repetido, true);
  assert.match(b.texto, /Ya entraste hace menos de 1 min/);
  assert.equal((await t.q(`select count(*)::int n from public.ingresos where socio_id = $1 and anulado_en is null`, [t.ctx.socios.al_dia]))[0].n, antes, "no se anotó otra entrada");
  await anularTodo(); await sembrar(90);
  const c = await entrar(token, "30111222");
  assert.match(c.texto, /Ya entraste hace 1 min/, JSON.stringify(c));
  await anularTodo(); await sembrar(180);            // 3 minutos: ya no es antirrebote
  const dd = await entrar(token, "30111222");
  assert.ok(!dd.antirrebote, JSON.stringify(dd));
  assert.equal(dd.repetido, true);
});

test("sin la llave es el kiosco de siempre (no hay antirrebote)", async () => {
  await llave(false);
  await anularTodo(); await sembrar(10);
  const r = await entrar(token, "30111222");
  assert.ok(!r.antirrebote);
  assert.match(r.texto, /Ya entraste a las/);
  await llave(true);
});

test("el QR firmado: vale en su ventana de 30 s, una sola vez; uno viejo se rechaza", async () => {
  await anularTodo();
  const ahora = (await t.q(`select now()::text n`))[0].n;
  const c1 = await qr(ahora);
  const c2 = await qr(await hace(-30));   // el de la ventana siguiente: distinto del primero
  assert.notEqual(c1, c2, "el QR cambia cada 30 segundos");
  const viejo = await qr(await hace(120));
  await comoTablet(() => t.falla(() => t.q(`select public.kiosco_entrar_2($1, $2)`, [token, viejo]), /venció/));
  const ok = await entrar(token, c1);
  assert.equal(ok.nombre, "Testigo");
  await comoTablet(() => t.falla(() => t.q(`select public.kiosco_entrar_2($1, $2)`, [token, c1]), /ya se usó/));
  const falso = c2.slice(0, -1) + (c2.endsWith("0") ? "1" : "0");
  await comoTablet(() => t.falla(() => t.q(`select public.kiosco_entrar_2($1, $2)`, [token, falso]), /no es válido/));
});

test("otro gimnasio: ni el DNI ni el QR de un socio sirven en la tablet ajena; token inventado, error", async () => {
  await comoTablet(() => t.falla(() => t.q(`select public.kiosco_entrar_2($1, '30111222')`, [token2]), /No encontramos ese DNI/));
  const ajeno = await qr(await hace(0));
  await comoTablet(() => t.falla(() => t.q(`select public.kiosco_entrar_2($1, $2)`, [token2, ajeno]), /no usa QR|otro gimnasio/));
  await comoTablet(() => t.falla(() => t.q(`select public.kiosco_entrar_2('inventado', '30111222')`), /no está autorizada/));
});
