import { describe, expect, it } from "vitest";
import { resumenDispositivo } from "./dispositivo";

describe("resumenDispositivo", () => {
  it("dice sistema y navegador, sin la huella completa", () => {
    expect(resumenDispositivo("Mozilla/5.0 (Linux; Android 14; SM-A146M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")).toBe("Android · Chrome");
    expect(resumenDispositivo("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1")).toBe("iPhone · Safari");
    expect(resumenDispositivo(null)).toBeNull();
    expect(resumenDispositivo("curl/8")).toBe("Otro");
  });
});
