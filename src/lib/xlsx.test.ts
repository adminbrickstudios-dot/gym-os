import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { aXlsx } from "./xlsx";

describe("aXlsx", () => {
  it("arma las partes de un .xlsx, con números como números y el texto escapado", () => {
    const z = unzipSync(aXlsx("Planilla", ["Cuándo", "Monto"], [["a & <b>", 1500.5], ["", null]]));
    expect(Object.keys(z).sort()).toEqual(["[Content_Types].xml", "_rels/.rels", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml"]);
    const hoja = strFromU8(z["xl/worksheets/sheet1.xml"]);
    expect(hoja).toContain("a &amp; &lt;b&gt;");
    expect(hoja).toContain('<c r="B2"><v>1500.5</v></c>');
    expect(hoja).toContain('<c r="A1" t="inlineStr" s="1">');
  });
});
