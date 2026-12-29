// Etapa 22: mover una clase (con «Mover» y arrastrando, con Deshacer), los anotados quedan para avisar, y cancelar el día.
import { CELU, COMPU, GIMNASIO, aparece, chequear, consulta, entrar, gimnasioDe, navegador, pagina, resultado, socioDePrueba } from "./comun.mjs";

const g = await gimnasioDe();
const socio = await socioDePrueba();
// Una semana lejos (para que cancelar un día no toque las clases que miran otros recorridos), en una hora que nadie usa.
const sumar = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const base = sumar(g.hoy, 35);
const lunes = sumar(base, -((new Date(`${base}T12:00:00Z`).getUTCDay() + 6) % 7));
const martes = sumar(lunes, 1), jueves = sumar(lunes, 3);
const minuto = String(1 + (Date.now() % 58)).padStart(2, "0");

const b = await navegador();
const p = await pagina(b, COMPU);
await entrar(p, "duena@ejemplo.invalid");
await p.goto(`${GIMNASIO()}/panel/clases?semana=${lunes}`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});

await p.locator("[data-clase-extra-abrir]").click();
await p.locator("[data-extra-actividad] option").first().waitFor({ state: "attached", timeout: 30000 });
await p.locator("[data-extra-cuando]").fill(`${lunes}T05:${minuto}`);
await p.locator("[data-extra-crear]").click();
await p.locator("[data-clase-extra]").waitFor({ state: "detached", timeout: 30000 });
const [clase] = await consulta(`select id from public.clases where gimnasio_id = $1 and (inicio at time zone $2) = $3::timestamp`, [g.id, g.zona, `${lunes} 05:${minuto}`]);
chequear(!!clase, "clase extra creada en la semana de prueba", "no se creó la clase extra");
await consulta(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [g.id, clase.id, socio.id]);
// Mover cancela la clase vieja y crea otra: se sigue a la clase viva de nuestra actividad en esa hora.
const viva = async () => (await consulta(`select id, to_char(inicio at time zone $2, 'YYYY-MM-DD HH24:MI') h from public.clases c where c.gimnasio_id = $1 and c.cancelada_en is null
  and c.actividad_id = (select actividad_id from public.clases where id = $3) and to_char(c.inicio at time zone $2, 'HH24:MI') = $4 and (c.inicio at time zone $2)::date between $5::date and $5::date + 6`, [g.id, g.zona, clase.id, `05:${minuto}`, lunes]))[0];

await p.goto(`${GIMNASIO()}/panel/clases?semana=${lunes}&clase=${clase.id}`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
await p.locator("[data-mover-abrir]").click();
await p.locator("[data-mover-cuando]").fill(`${martes}T05:${minuto}`);
await p.locator("[data-mover-confirmar]").click();
chequear(await aparece(p.locator("[data-cartel-mover] [data-deshacer-mover]"), 20000), "«Mover» deja el cartel con Deshacer", "no salió el cartel de Deshacer");
const movida = await viva();
chequear(movida?.h === `${martes} 05:${minuto}`, "la clase quedó el martes", `la clase no se movió (${movida?.h})`);
await p.goto(`${GIMNASIO()}/panel/clases/por-avisar`, { waitUntil: "load", timeout: 90000 });
chequear(await aparece(p.locator("[data-por-avisar-clase]", { hasText: `05:${minuto}` }), 20000), "los anotados quedan para avisar", "la clase movida no está en Por avisar");

await p.goto(`${GIMNASIO()}/panel/clases?semana=${lunes}&clase=${clase.id}`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
await p.locator(`[data-clase-d2="${movida.id}"]`).dragTo(p.locator(`[data-dia-destino="${jueves}"]`).first());
chequear(await aparece(p.locator("[data-cartel-mover] [data-deshacer-mover]"), 20000), "arrastrar a otro día mueve la clase", "arrastrar no movió");
chequear((await viva())?.h === `${jueves} 05:${minuto}`, "quedó el jueves a la misma hora", "arrastrando no quedó el jueves");
await p.locator("[data-cartel-mover] [data-deshacer-mover]").click();
chequear(await aparece(p.locator("[data-cartel-mover]", { hasText: "volvió" }), 20000), "Deshacer avisa que volvió", "Deshacer no avisó");
chequear((await viva())?.h === `${martes} 05:${minuto}`, "Deshacer la vuelve al martes", "Deshacer no la volvió");

await p.goto(`${GIMNASIO()}/panel/clases?semana=${lunes}&clase=${clase.id}`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
await p.locator("[data-cancelar-dia-abrir]").click();
await p.locator("[data-cancelar-fecha]").fill(martes);
await p.locator("[data-cancelar-motivo]").fill("Prueba de cancelar el día");
await p.locator("[data-cancelar-confirmar]").click();
chequear(await aparece(p.locator("[data-cancelar-ok]"), 30000), "cancelar el día avisa cuántas canceló", "cancelar el día no respondió bien");
chequear(!(await viva()), "la clase quedó cancelada", "la clase no quedó cancelada");

// El profe no mueve ni cancela, y en el celular «Mover» está a mano.
const pr = await pagina(b, COMPU);
await entrar(pr, "profe@ejemplo.invalid");
await pr.goto(`${GIMNASIO()}/panel/clases`, { waitUntil: "load", timeout: 90000 });
chequear((await pr.locator("[data-cancelar-dia-abrir], [data-mover-abrir]").count()) === 0, "el profe no ve mover ni cancelar el día", "el profe ve controles de dueña");
const c = await pagina(b, CELU);
await entrar(c, "duena@ejemplo.invalid");
await c.goto(`${GIMNASIO()}/panel/clases`, { waitUntil: "load", timeout: 90000 });
chequear(await aparece(c.locator("[data-cancelar-dia-abrir]"), 20000), "en el celular se puede cancelar el día", "en el celular falta cancelar el día");

await b.close();
resultado();
