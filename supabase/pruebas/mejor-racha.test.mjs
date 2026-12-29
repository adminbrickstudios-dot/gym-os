// Etapa 23 · 5 (migración 20261229150000): la mejor racha viva del gimnasio. Solo el socio propio o el equipo del gimnasio.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, usuario, ajeno, socio;
before(async () => {
  t = await abrir("prueba-mejor-racha");
  [{ id: usuario }] = await t.q(`insert into auth.users (email) values ('racha@ejemplo.invalid') returning id`);
  [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ('racha-ajeno@ejemplo.invalid') returning id`);
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono, usuario_id) values ($1,'Con','Racha','+5490000111555',$2) returning id`, [t.g, usuario]);
});
after(async () => t && t.cerrar());

test("el socio ve un número y sin entradas es cero", async () => {
  await t.comoUsuario(usuario, async () => {
    const [{ r }] = await t.q(`select public.mejor_racha_gimnasio($1) r`, [socio]);
    assert.equal(r, 0);
  });
});

test("alguien de afuera da error, no cero", async () => {
  await assert.rejects(() => t.comoUsuario(ajeno, () => t.q(`select public.mejor_racha_gimnasio($1)`, [socio])));
});
