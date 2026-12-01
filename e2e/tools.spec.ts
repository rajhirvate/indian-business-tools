import { expect, test } from "@playwright/test";
import ExcelJS from "exceljs";
import JSZip from "jszip";

test.describe("salary slip maker", () => {
  test("fills the slip, updates the words, and downloads PDF, Excel and Word", async ({ page, viewport }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Free salary slip maker" })).toBeVisible();
    await expect(page.getByTestId("net-words")).toContainText("Rupees Sixty Thousand Three Hundred Only");

    await page.getByLabel("Employee name").fill("Rahul Mehta");
    await page.getByLabel("Basic amount").fill("50000");
    await expect(page.getByTestId("net-pay")).toContainText("70,300.00");
    await expect(page.getByTestId("net-words")).toContainText("Rupees Seventy Thousand Three Hundred Only");

    if (viewport && viewport.width <= 400) {
      await page.evaluate(() => window.scrollTo(0, 900));
      const box = await page.getByTestId("download-pdf").boundingBox();
      expect(box).toBeTruthy();
      expect(box!.y).toBeGreaterThan(viewport.height - 180);
      expect(box!.y).toBeLessThan(viewport.height);
    }

    await page.locator("#authorise input").check();

    const pdfDownload = page.waitForEvent("download");
    await page.getByTestId("download-pdf").click();
    const pdf = await pdfDownload;
    expect(pdf.suggestedFilename()).toMatch(/Rahul_Mehta_SalarySlip_.*\.pdf/);
    const pdfPath = await pdf.path();
    expect(pdfPath).toBeTruthy();
    const pdfBytes = await read(pdfPath!);
    expect(pdfBytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdfBytes.byteLength).toBeGreaterThan(2000);

    const xlsxDownload = page.waitForEvent("download");
    await page.getByTestId("download-xlsx").click();
    const xlsx = await xlsxDownload;
    expect(xlsx.suggestedFilename()).toMatch(/\.xlsx$/);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile((await xlsx.path())!);
    const sheet = workbook.getWorksheet("SalarySlip");
    expect(sheet?.getCell("B6").value).toBe("Rahul Mehta");
    const formulas: string[] = [];
    sheet?.eachRow((row) => {
      row.eachCell((cell) => {
        const value = cell.value;
        if (value && typeof value === "object" && "formula" in value) formulas.push(String(value.formula));
      });
    });
    expect(formulas.some((formula) => formula.startsWith("SUM("))).toBe(true);
    expect(formulas).toContain("Calc!B20");

    const docxDownload = page.waitForEvent("download");
    await page.getByTestId("download-docx").click();
    const docx = await docxDownload;
    expect(docx.suggestedFilename()).toMatch(/\.docx$/);
    const zip = await JSZip.loadAsync(await read((await docx.path())!));
    const xml = await zip.file("word/document.xml")?.async("string");
    expect(xml).toContain("Rahul Mehta");
    expect(xml).toContain("Seventy Thousand Three Hundred");
  });
});

test.describe("GST calculator", () => {
  test("adds, splits and removes GST", async ({ page }) => {
    await page.goto("/gst-calculator");
    await expect(page.getByRole("heading", { level: 1, name: "GST calculator" })).toBeVisible();
    await expect(page.getByTestId("gst-tax")).toContainText("1,800.00");
    await expect(page.getByTestId("gst-total")).toContainText("11,800.00");
    await expect(page.getByTestId("gst-cgst")).toContainText("900.00");
    await expect(page.getByTestId("gst-sgst")).toContainText("900.00");
    await expect(page.getByTestId("gst-words")).toContainText("Rupees Eleven Thousand Eight Hundred Only");

    await page.getByLabel("Supply type").selectOption("inter");
    await expect(page.getByTestId("gst-igst")).toContainText("1,800.00");
    await expect(page.getByTestId("gst-cgst")).toHaveCount(0);

    await page.getByLabel("Supply type").selectOption("intra");
    await page.getByRole("radio", { name: /already includes GST/ }).check();
    await page.getByLabel("Line 1 amount").fill("11800");
    await expect(page.getByTestId("gst-taxable")).toContainText("10,000.00");
    await expect(page.getByTestId("gst-tax")).toContainText("1,800.00");

    await page.getByRole("button", { name: "Add a line" }).click();
    await page.getByLabel("Line 2 amount").fill("1000");
    await page.getByLabel("Line 2 GST rate").selectOption("5");
    await expect(page.getByTestId("gst-total")).toBeVisible();
  });
});

test("excel page shows the live formulas and links to the maker", async ({ page }) => {
  await page.goto("/salary-slip-format-in-excel");
  await expect(page.getByText("=SUM(B13:B18)").first()).toBeVisible();
  await expect(page.getByText("=Calc!B20").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Make a salary slip" })).toBeVisible();
});

async function read(filePath: string): Promise<Buffer> {
  const { readFile } = await import("node:fs/promises");
  return readFile(filePath);
}
