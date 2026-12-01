import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { buildDocx } from "@/lib/docxSlip";
import { buildPdf } from "@/lib/pdfSlip";
import { exampleSlipView } from "@/lib/sample";
import {
  SIMPLE_FORMULAS,
  STANDARD_FORMULAS,
  buildFilledWorkbook,
  buildSimpleWorkbook,
  buildStandardWorkbook,
  workbookToBytes,
} from "@/lib/salaryWorkbook";

function formulaAt(wb: ExcelJS.Workbook, sheet: string, address: string): string {
  const cell = wb.getWorksheet(sheet)?.getCell(address);
  const value = cell?.value;
  if (value && typeof value === "object" && "formula" in value) return String(value.formula);
  return "";
}

async function loadBytes(bytes: Uint8Array): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes as unknown as ExcelJS.Buffer);
  return wb;
}

describe("salary workbooks", () => {
  it("puts live SUM, net and words formulas in the standard file", () => {
    const wb = buildStandardWorkbook();
    for (const item of STANDARD_FORMULAS) {
      expect(formulaAt(wb, "SalarySlip", item.cell)).toBe(item.formula.slice(1));
    }
    expect(wb.getWorksheet("Calc")?.getCell("A20").value).toBe("Amount in words");
    expect(formulaAt(wb, "Calc", "B20")).toContain("Rupees");
    expect(wb.getWorksheet("Words")?.getCell("B42").value).toBe("Forty");
    expect(wb.getWorksheet("Instructions")?.getCell("B12").value).toBe(25000);
  });

  it("puts live totals in the basic file without statutory formulas", () => {
    const wb = buildSimpleWorkbook();
    for (const item of SIMPLE_FORMULAS) {
      expect(formulaAt(wb, "SalarySlip", item.cell)).toBe(item.formula.slice(1));
    }
    expect(formulaAt(wb, "SalarySlip", "B13")).toBe("");
    expect(wb.getWorksheet("SalarySlip")?.getCell("B13").value).toBe(18000);
  });

  it("exports a filled slip with formulas that still add up", () => {
    const slip = exampleSlipView();
    const wb = buildFilledWorkbook(slip);
    expect(wb.getWorksheet("SalarySlip")?.getCell("B6").value).toBe("Ananya Sharma");
    expect(formulaAt(wb, "SalarySlip", "B17")).toMatch(/^SUM\(B13:B16\)$/);
    expect(formulaAt(wb, "SalarySlip", "B19")).toBe("Calc!B20");
    const netFormula = formulaAt(wb, "SalarySlip", "B18");
    expect(netFormula).toBe("ROUND(B17-E17,2)");
  });
});

describe("LibreOffice recalculates the words", () => {
  it("updates amount in words when basic or the PF ceiling changes", async () => {
    const standard = await workbookToBytes(buildStandardWorkbook());
    expect(await calculatedWords(standard)).toBe("Rupees Sixty Thousand Three Hundred Only");

    const higherBasic = await loadBytes(standard);
    higherBasic.getWorksheet("SalarySlip")!.getCell("B13").value = 50000;
    expect(await calculatedWords(await workbookToBytes(higherBasic))).toBe(
      "Rupees Seventy Four Thousand Three Hundred Only",
    );

    const oldCeiling = await loadBytes(standard);
    oldCeiling.getWorksheet("Instructions")!.getCell("B12").value = 15000;
    expect(await calculatedWords(await workbookToBytes(oldCeiling))).toBe(
      "Rupees Sixty One Thousand Five Hundred Only",
    );

    const simple = await workbookToBytes(buildSimpleWorkbook());
    expect(await calculatedWords(simple)).toBe("Rupees Twenty Five Thousand Two Hundred Only");
    const simpleEdited = await loadBytes(simple);
    simpleEdited.getWorksheet("SalarySlip")!.getCell("B13").value = 20000;
    expect(await calculatedWords(await workbookToBytes(simpleEdited))).toBe(
      "Rupees Twenty Seven Thousand Two Hundred Only",
    );
  });
});

describe("pdf and word samples", () => {
  it("builds a PDF and a Word file for the worked example", async () => {
    const fonts = {
      regular: readFileSync("public/fonts/NotoSans-Regular.ttf"),
      bold: readFileSync("public/fonts/NotoSans-Bold.ttf"),
    };
    const slip = exampleSlipView();
    const pdf = await buildPdf(slip, fonts, new Date("2026-12-01T00:00:00Z"));
    expect(Buffer.from(pdf.subarray(0, 5)).toString()).toBe("%PDF-");
    expect(pdf.byteLength).toBeGreaterThan(2000);

    const docx = await buildDocx(slip);
    expect(Buffer.from(docx.subarray(0, 2)).toString()).toBe("PK");
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(docx);
    const xml = await zip.file("word/document.xml")?.async("string");
    expect(xml).toContain("Ananya Sharma");
    expect(xml).toContain("Sixty Thousand Three Hundred");
  });
});

async function calculatedWords(bytes: Uint8Array): Promise<string> {
  const dir = mkdtempSync(path.join(tmpdir(), "slip-xlsx-"));
  const profile = mkdtempSync(path.join(tmpdir(), "lo-profile-"));
  const xlsx = path.join(dir, "slip.xlsx");
  writeFileSync(xlsx, bytes);
  execFileSync(
    "soffice",
    [
      "--headless",
      "--norestore",
      "--nolockcheck",
      "--nologo",
      `-env:UserInstallation=file://${profile}`,
      "--convert-to",
      "csv:Text - txt - csv (StarCalc):44,34,76",
      "--outdir",
      dir,
      xlsx,
    ],
    {
      env: { ...process.env, LANG: "en_US.UTF-8", LC_ALL: "en_US.UTF-8" },
      timeout: 90_000,
      stdio: "pipe",
    },
  );
  const csv = readFileSync(path.join(dir, "slip.csv"), "utf8");
  const match = csv.match(/Rupees [^"\n]+ Only|Net pay is negative[^"\n]*/);
  if (!match) {
    throw new Error(`Amount in words was not calculated.\n${csv.slice(0, 1500)}`);
  }
  return match[0].trim();
}
