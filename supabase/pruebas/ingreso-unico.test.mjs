// Etapa 23 · 2 (migración 20261229140000): qué hay en este gimnasio para un mail, un DNI o un celular. Solo el servidor.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, usuario, ajeno;
before(async () => {
  t = await abrir("prueba-ingreso-unico");
  [{ id: usuario }] = await t.q(`insert into auth.users (email) values ('con@ejemplo.invalid') returning id`);
  [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ('otrogym@ejemplo.invalid') returning id`);
  await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono, dni, usuario_id) values ($1,'Con','Cuenta','+5490000111333','30111333',$2)`, [t.g, usuario]);
  await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono, dni, email) values ($1,'Sin','Cuenta','+5490000111444','30111444','ficha@ejemplo.invalid')`, [t.g]);
});
after(async () => t && t.cerrar());

const estado = async (texto) => {
  await t.db.query("savepoint s1");
  await t.db.query("set local role service_role");
  await t.q(`select set_config('request.jwt.claims', '{"role":"service_role"}', true)`);
  try { const [{ r }] = await t.q(`select public.estado_para_ingresar($1, $2) r`, [t.g, texto]); return r; }
  finally { await t.db.query("reset role"); await t.db.query("release savepoint s1"); }
};

test("con mail: cuenta, ficha sin cuenta, cuenta de otro gimnasio o nada", async () => {
  assert.equal((await estado("Con@ejemplo.invalid")).estado, "cuenta");
  assert.equal((await estado("ficha@ejemplo.invalid")).estado, "ficha_sin_cuenta");
  assert.equal((await estado("otrogym@ejemplo.invalid")).estado, "otra_cuenta");
  assert.equal((await estado("nadie@ejemplo.invalid")).estado, "nada");
});

test("con DNI o celular: encuentra la cuenta de ESTE gimnasio", async () => {
  assert.deepEqual([(await estado("30111333")).estado, (await estado("30111333")).email], ["cuenta", "con@ejemplo.invalid"]);
  assert.equal((await estado("+54 9 000 011-1333")).email, "con@ejemplo.invalid");
  assert.equal((await estado("30.111.444")).estado, "ficha_sin_cuenta");
  assert.equal((await estado("39999999")).estado, "nada");
});

test("permisos: el navegador no puede preguntar quién tiene cuenta", async () => {
  await t.comoUsuario(ajeno, () => t.falla(() => t.q(`select public.estado_para_ingresar($1, '30111333')`, [t.g]), /permission denied|servidor/));
  await t.comoUsuario(ajeno, () => t.falla(() => t.q(`select public.anular_envio_publico_persona('alta_online', '1')`), /permission denied|servidor/));
});
