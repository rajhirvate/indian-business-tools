import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildDocx } from "../src/lib/docxSlip";
import { buildPdf } from "../src/lib/pdfSlip";
import { blankSlipView, exampleSlipView } from "../src/lib/sample";
import {
  buildSimpleWorkbook,
  buildStandardWorkbook,
  workbookToBytes,
} from "../src/lib/salaryWorkbook";

const outDir = path.join(process.cwd(), "public", "downloads");
const created = new Date("2026-12-01T00:00:00.000Z");

async function main() {
  mkdirSync(outDir, { recursive: true });
  const fonts = {
    regular: readFileSync(path.join(process.cwd(), "public/fonts/NotoSans-Regular.ttf")),
    bold: readFileSync(path.join(process.cwd(), "public/fonts/NotoSans-Bold.ttf")),
  };
  const filled = exampleSlipView();
  const files: Array<[string, Uint8Array]> = [
    ["salary-slip-format-india.xlsx", await workbookToBytes(buildStandardWorkbook())],
    ["salary-slip-format-simple.xlsx", await workbookToBytes(buildSimpleWorkbook())],
    ["salary-slip-format.docx", await buildDocx(filled)],
    ["salary-slip-format-simple.docx", await buildDocx(blankishSimple())],
    ["salary-slip-sample.pdf", await buildPdf(filled, fonts, created)],
    ["salary-slip-blank.pdf", await buildPdf(blankSlipView(), fonts, created)],
  ];
  for (const [name, bytes] of files) {
    const target = path.join(outDir, name);
    writeFileSync(target, bytes);
    console.log(`${name} ${bytes.byteLength} bytes`);
  }
}

function blankishSimple() {
  const slip = blankSlipView();
  return {
    ...slip,
    earnings: [
      { label: "Basic", amount: 0, ytd: 0 },
      { label: "HRA", amount: 0, ytd: 0 },
      { label: "Other allowance", amount: 0, ytd: 0 },
    ],
    deductions: [
      { label: "Provident fund (PF)", amount: 0, ytd: 0 },
      { label: "Professional tax", amount: 0, ytd: 0 },
      { label: "Other deduction", amount: 0, ytd: 0 },
    ],
  };
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
