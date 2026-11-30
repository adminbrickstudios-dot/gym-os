import { describe, expect, it } from "vitest";
import { BLOQUES, REDIRECCION_BLOQUE, barraCelular, bloquesPara, menuBloques, principalesDe } from "./organizacion";
import { DESTINO, PRIMERA_PESTANA, rutaDeSiempre } from "./rutas";
import { GRUPOS, SECCIONES, seccionesPara } from "./secciones";

describe("Pase 2.0 · organización: el menú en bloques", () => {
  it("12 entradas, tres por bloque, en los cuatro bloques de siempre", () => {
    expect(BLOQUES).toHaveLength(12);
    for (const g of GRUPOS) expect(BLOQUES.filter((b) => b.grupo === g)).toHaveLength(3);
    for (const b of BLOQUES) expect(b.linea.length).toBeGreaterThan(8);
  });

  it("nada se pierde: cada sección del menú de antes es pestaña de algún bloque (salvo Fichar, que pasa a botón arriba)", () => {
    const enBloques = new Set(BLOQUES.flatMap((b) => b.pestanas.map((p) => p.seccion)));
    const faltan = SECCIONES.map((s) => s.clave).filter((c) => c !== "fichar" && !enBloques.has(c as keyof typeof DESTINO));
    expect(faltan).toEqual([]);
  });

  it("cada dirección vieja de una pestaña lleva a su pestaña; Interesados queda en Socios", () => {
    for (const b of BLOQUES.filter((x) => x.pestanas.length > 1)) {
      for (const p of b.pestanas) expect(REDIRECCION_BLOQUE[DESTINO[p.seccion]], p.seccion).toMatch(/^\/panel\/bloque\/[a-z]+\?pestana=[a-z_]+$/);
    }
    expect(REDIRECCION_BLOQUE["/panel/prospectos"]).toBe("/panel/bloque/socios?pestana=prospectos");
    expect(REDIRECCION_BLOQUE["/panel/avisos"]).toBe("/panel/bloque/hoy?pestana=avisos");
    // Las de una sola pestaña no se mueven.
    for (const r of ["/panel/entrada", "/panel/clases", "/panel/mensajes", "/panel/planes", "/panel/fichar", "/panel"]) expect(REDIRECCION_BLOQUE[r]).toBeUndefined();
  });

  it("el dueño ve los 12; el profe solo lo suyo; un bloque sin pestañas no aparece", () => {
    expect(bloquesPara(seccionesPara("dueno", []))).toHaveLength(12);
    const profe = bloquesPara(seccionesPara("profe", [])).map((b) => b.clave);
    expect(profe).toContain("clases");
    expect(profe).toContain("sala");
    expect(profe).not.toContain("caja");
    expect(profe).not.toContain("resultado");
    // Sin clases ni rutinas ni máquinas ni incidentes, el profe no tiene "Sala y rutinas".
    const apagadas = ["rutinas", "maquinas", "incidentes"];
    expect(bloquesPara(seccionesPara("profe", apagadas)).map((b) => b.clave)).not.toContain("sala");
    // Un gimnasio sin PT, lockers ni eventos no ve Extras.
    expect(bloquesPara(seccionesPara("dueno", ["pt", "lockers", "eventos"])).map((b) => b.clave)).not.toContain("extras");
  });

  it("celular: Inicio · Entrada · Hoy · Socios (y Más aparte)", () => {
    expect(barraCelular(seccionesPara("recepcion", [])).map((x) => x.titulo)).toEqual(["Inicio", "Entrada", "Hoy", "Socios"]);
    const menu = menuBloques(seccionesPara("dueno", []));
    expect(menu.find((b) => b.clave === "hoy")?.ruta).toBe("/panel/bloque/hoy");
    expect(menu.find((b) => b.clave === "entrada")?.ruta).toBe("/panel/entrada");
    expect(menu.find((b) => b.clave === "socios")?.rutas).toContain("/panel/retencion");
  });

  // 29/11: el profe tocaba "Para hacer hoy" y la recepción "Sala" y les abría una pestaña que su rol no ve ("No tenés acceso").
  it("cada rol: cada entrada del menú y de la barra abre en una pestaña que ese rol ve", () => {
    for (const rol of ["dueno", "encargado", "recepcion", "profe"] as const) {
      const sec = seccionesPara(rol, []);
      const bloques = bloquesPara(sec);
      const abre = (ruta: string, clave: string) => {
        const b = bloques.find((x) => x.clave === clave)!;
        const pedida = new URL(ruta, "http://x").searchParams.get("pestana");
        const seccion = b.pestanas.length === 1 ? b.pestanas[0].seccion : (pedida ?? b.pestanas[0].seccion);
        expect(b.visibles.map((p) => p.seccion), `${rol} · ${clave} abre ${seccion}`).toContain(seccion);
      };
      for (const m of menuBloques(sec)) abre(m.ruta, m.clave);
      for (const x of barraCelular(sec).filter((y) => y.clave !== "inicio")) abre(x.ruta, x.clave);
    }
    const ruta = (rol: "profe" | "recepcion", clave: string) => menuBloques(seccionesPara(rol, [])).find((b) => b.clave === clave)?.ruta;
    expect(ruta("profe", "hoy")).toBe("/panel/bloque/hoy?pestana=tareas");
    expect(ruta("recepcion", "sala")).toBe("/panel/bloque/sala?pestana=maquinas");
    // El dueño sigue abriendo cada bloque en su primera pestaña, sin ?pestana=.
    expect(ruta("recepcion" as never, "hoy")).toBe("/panel/bloque/hoy");
  });

  it("la lista de Para hacer hoy no se muestra a quien la base no se la da (el profe)", () => {
    const hoy = (rol: "dueno" | "encargado" | "recepcion" | "profe") => bloquesPara(seccionesPara(rol, [])).find((b) => b.clave === "hoy")?.visibles.map((p) => p.seccion);
    for (const rol of ["dueno", "encargado", "recepcion"] as const) expect(hoy(rol)?.[0]).toBe("hoy");
    expect(hoy("profe")).not.toContain("hoy");
  });

  it("PRIMERA_PESTANA (rutas.ts, para el navegador) es la primera pestaña de cada bloque de BLOQUES", () => {
    for (const b of BLOQUES.filter((x) => x.pestanas.length > 1)) expect(PRIMERA_PESTANA[b.clave], b.clave).toBe(b.pestanas[0].seccion);
    expect(rutaDeSiempre("/panel/bloque/socios", "retencion")).toBe("/panel/retencion");
    expect(rutaDeSiempre("/panel/bloque/resultado", null)).toBe("/panel/resultado");
    expect(rutaDeSiempre("/panel/socios", null)).toBe("/panel/socios");
    // La dirección de cada sección de un bloque es /panel/<clave con guiones> (así ruta-de-siempre.ts no lleva DESTINO al navegador).
    for (const b of BLOQUES) for (const p of b.pestanas) if (p.seccion !== "prospectos" && p.seccion !== "hoy") expect(rutaDeSiempre(`/panel/bloque/${b.clave}`, p.seccion), p.seccion).toBe(DESTINO[p.seccion]);
  });

  // Vuelta grande 29/11 · ítem 2: el lateral sale de datos (por gimnasio y rol); lo que el rol no ve no aparece en ningún lado.
  it("lateral: por defecto Entrada, Para hacer hoy, Socios, Caja y Clases; lo elegido manda, en su orden; nunca algo que el rol no ve", () => {
    const dueno = seccionesPara("dueno", []);
    expect(menuBloques(dueno).filter((b) => b.principal).map((b) => b.clave)).toEqual(["entrada", "hoy", "socios", "caja", "clases"]);
    expect(menuBloques(seccionesPara("dueno", ["clases"])).filter((b) => b.principal).map((b) => b.clave)).toEqual(["entrada", "hoy", "socios", "caja"]);
    expect(menuBloques(seccionesPara("profe", [])).filter((b) => b.principal).map((b) => b.clave)).toContain("clases");
    expect(principalesDe(bloquesPara(dueno), ["resultado", "clases"]).map((b) => b.clave)).toEqual(["resultado", "clases"]);
    const profe = seccionesPara("profe", []);
    expect(principalesDe(bloquesPara(profe), ["caja", "resultado", "clases"]).map((b) => b.clave)).toEqual(["clases"]);
    expect(barraCelular(dueno, ["clases", "caja", "socios", "resultado"]).map((x) => x.clave)).toEqual(["inicio", "clases", "caja", "socios"]);
    expect(menuBloques(dueno).find((b) => b.clave === "sueldos")?.grupoManejo).toBe("Equipo");
  });
});
