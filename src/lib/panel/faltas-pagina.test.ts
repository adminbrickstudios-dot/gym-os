import { describe, expect, it } from "vitest";
import { faltasDePagina } from "./faltas-pagina";
import type { Agenda } from "@/lib/horarios";
import type { Landing } from "@/lib/landing";

const pagina = (x: { direccion?: string | null; whatsapp?: string | null; publicada?: boolean }) =>
  ({ publicada: x.publicada ?? true, sedes: [{ nombre: "Central", direccion: x.direccion ?? null, mapa_url: null, telefono: null }], contacto: { whatsapp: x.whatsapp ?? null, mensaje_whatsapp: "", instagram: null, email: null } }) as unknown as Landing;
const conHorario: Agenda = { sedes: [{ sede_id: "s", sede: "Central", abierto: true, texto: null, franjas: [{ dia: 1, abre: "07:00", cierra: "22:00" }] }], cierres: [] };
const sinHorario: Agenda = { sedes: [{ sede_id: "s", sede: "Central", abierto: false, texto: null, franjas: [] }], cierres: [] };

describe("lo que le falta a la página del gimnasio (29/11)", () => {
  it("completa: nada", () => {
    expect(faltasDePagina(pagina({ direccion: "Calle 1", whatsapp: "+5490001234567" }), conHorario)).toEqual([]);
  });
  it("sin dirección, horario ni WhatsApp: las tres, cada una con a dónde se completa", () => {
    const f = faltasDePagina(pagina({}), sinHorario);
    expect(f.map((x) => x.clave)).toEqual(["direccion", "horario", "whatsapp"]);
    for (const x of f) expect(x.href).toMatch(/^\/panel\/configuracion\?pestana=/);
  });
  it("sin agenda (no se pudo leer) cuenta como sin horario; una página sin publicar no avisa", () => {
    expect(faltasDePagina(pagina({ direccion: "Calle 1", whatsapp: "1" }), null).map((x) => x.clave)).toEqual(["horario"]);
    expect(faltasDePagina(pagina({ publicada: false }), null)).toEqual([]);
    expect(faltasDePagina(null, null)).toEqual([]);
  });
});
