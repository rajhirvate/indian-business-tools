import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { formatInr } from "./money";
import type { SlipView } from "./salary";

const NAVY = "0B3A82";
const LINE = "D6D3CD";
const INK = "1C1917";
const MUTED = "57534E";

function border() {
  const edge = { style: BorderStyle.SINGLE, size: 4, color: LINE };
  return { top: edge, bottom: edge, left: edge, right: edge };
}

function run(text: string, options?: { bold?: boolean; size?: number; color?: string }) {
  return new TextRun({
    text: text || " ",
    bold: options?.bold,
    font: "Calibri",
    size: options?.size ?? 20,
    color: options?.color ?? INK,
  });
}

function cell(
  text: string,
  width: number,
  options?: { bold?: boolean; fill?: string; align?: (typeof AlignmentType)["RIGHT"]; color?: string; span?: number },
) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    columnSpan: options?.span,
    borders: border(),
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    shading: options?.fill ? { fill: options.fill } : undefined,
    children: [
      new Paragraph({
        alignment: options?.align,
        children: [run(text, { bold: options?.bold, color: options?.color })],
      }),
    ],
  });
}

function parseDataUrl(dataUrl: string): { type: "png" | "jpg"; data: Uint8Array } | null {
  const match = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
  if (!match) return null;
  const binary = atob(match[2].replace(/\s/g, ""));
  const data = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) data[index] = binary.charCodeAt(index);
  return { type: match[1].toLowerCase() === "png" ? "png" : "jpg", data };
}

function money(value: number, blank: boolean | undefined): string {
  return blank ? "" : formatInr(value);
}

export function makeSalaryDocument(slip: SlipView): Document {
  const logo = slip.logoDataUrl ? parseDataUrl(slip.logoDataUrl) : null;
  const signature = slip.signatureDataUrl ? parseDataUrl(slip.signatureDataUrl) : null;
  const rows = Math.max(slip.earnings.length, slip.deductions.length);
  const tableRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        cell("Earnings", 3200, { bold: true, fill: NAVY, color: "FFFFFF" }),
        cell("Amount (₹)", 1800, { bold: true, fill: NAVY, color: "FFFFFF", align: AlignmentType.RIGHT }),
        cell("Deductions", 3200, { bold: true, fill: NAVY, color: "FFFFFF" }),
        cell("Amount (₹)", 1800, { bold: true, fill: NAVY, color: "FFFFFF", align: AlignmentType.RIGHT }),
      ],
    }),
  ];
  for (let index = 0; index < rows; index += 1) {
    const earning = slip.earnings[index];
    const deduction = slip.deductions[index];
    const fill = index % 2 === 0 ? "F6F5F2" : "FFFFFF";
    tableRows.push(
      new TableRow({
        children: [
          cell(earning?.label ?? "", 3200, { fill }),
          cell(earning ? money(earning.amount, slip.blank) : "", 1800, { fill, align: AlignmentType.RIGHT }),
          cell(deduction?.label ?? "", 3200, { fill }),
          cell(deduction ? money(deduction.amount, slip.blank) : "", 1800, { fill, align: AlignmentType.RIGHT }),
        ],
      }),
    );
  }
  tableRows.push(
    new TableRow({
      children: [
        cell("Gross earnings", 3200, { bold: true, fill: "E8EEF8" }),
        cell(money(slip.gross, slip.blank), 1800, { bold: true, fill: "E8EEF8", align: AlignmentType.RIGHT }),
        cell("Total deductions", 3200, { bold: true, fill: "E8EEF8" }),
        cell(money(slip.totalDeductions, slip.blank), 1800, {
          bold: true,
          fill: "E8EEF8",
          align: AlignmentType.RIGHT,
        }),
      ],
    }),
  );

  const children: Array<Paragraph | Table> = [];
  if (logo) {
    children.push(
      new Paragraph({
        children: [
          new ImageRun({
            type: logo.type,
            data: logo.data,
            transformation: { width: 72, height: 72 },
          }),
        ],
      }),
    );
  }
  children.push(
    new Paragraph({
      children: [run(slip.companyName || (slip.blank ? "Company name" : ""), { bold: true, size: 32, color: NAVY })],
    }),
    new Paragraph({ children: [run(slip.companyAddress, { size: 18, color: MUTED })] }),
    new Paragraph({
      spacing: { before: 200, after: 120 },
      children: [
        run("Salary slip", { bold: true, size: 24, color: NAVY }),
        run(`    ${slip.periodLabel}`, { size: 22 }),
      ],
    }),
    new Paragraph({
      children: [
        run(
          `Employee: ${slip.employeeName || "—"}    ID: ${slip.employeeId || "—"}    ${slip.designation}${slip.department ? `, ${slip.department}` : ""}`,
        ),
      ],
    }),
    new Paragraph({
      children: [run(`PAN: ${slip.pan || "—"}    UAN: ${slip.uan || "—"}    Bank: ${slip.bankMasked || "—"}`, { size: 18 })],
    }),
    new Paragraph({
      spacing: { after: 160 },
      children: [
        run(
          `Working days ${slip.workingDays}    Days paid ${slip.daysPaid}    Loss of pay ${slip.lopDays}`,
          { size: 18, color: MUTED },
        ),
      ],
    }),
    new Table({ width: { size: 10080, type: WidthType.DXA }, rows: tableRows }),
    new Paragraph({
      spacing: { before: 200 },
      children: [run("Net pay", { color: MUTED, size: 18 })],
    }),
    new Paragraph({
      children: [run(slip.blank ? "" : `₹ ${formatInr(slip.net)}`, { bold: true, size: 28, color: NAVY })],
    }),
    new Paragraph({
      spacing: { before: 80 },
      children: [run(slip.blank ? "Rupees" : slip.words, { bold: true, size: 22 })],
    }),
  );
  if (slip.showYtd && !slip.blank) {
    children.push(
      new Paragraph({
        spacing: { before: 80 },
        children: [
          run(
            `Year to date — gross ₹ ${formatInr(slip.grossYtd)}, deductions ₹ ${formatInr(slip.deductionsYtd)}, net ₹ ${formatInr(slip.netYtd)}`,
            { size: 18, color: MUTED },
          ),
        ],
      }),
    );
  }
  children.push(
    new Paragraph({ spacing: { before: 400 }, children: [run(" ")] }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: signature
        ? [
            new ImageRun({
              type: signature.type,
              data: signature.data,
              transformation: { width: 120, height: 40 },
            }),
          ]
        : [run(" ")],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      border: { top: { style: BorderStyle.SINGLE, size: 6, color: LINE, space: 1 } },
      children: [run(slip.signatoryName || "Authorised signatory")],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [run(slip.signatoryTitle, { size: 18, color: MUTED })],
    }),
    new Paragraph({
      spacing: { before: 300 },
      children: [
        run(
          "Computer-generated salary slip. Issue only from authorised payroll records, for real employment. This is not a government certificate.",
          { size: 16, color: MUTED },
        ),
      ],
    }),
  );

  return new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
          },
        },
        children,
      },
    ],
  });
}

export async function buildDocx(slip: SlipView): Promise<Uint8Array> {
  const doc = makeSalaryDocument(slip);
  if (typeof window === "undefined") {
    const buffer = await Packer.toBuffer(doc);
    return new Uint8Array(buffer);
  }
  const blob = await Packer.toBlob(doc);
  return new Uint8Array(await blob.arrayBuffer());
}
