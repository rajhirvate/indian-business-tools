import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { formatInr } from "./money";
import type { SlipView } from "./salary";

const navy = rgb(0.043, 0.227, 0.51);
const ink = rgb(0.11, 0.098, 0.09);
const muted = rgb(0.34, 0.325, 0.306);
const line = rgb(0.84, 0.82, 0.78);
const paper = rgb(0.965, 0.961, 0.949);
const white = rgb(1, 1, 1);

export type PdfFonts = { regular: Uint8Array; bold: Uint8Array };

function sanitize(text: string): string {
  return text.replace(/[^\u0009\u000A\u000D\u0020-\u024F\u2000-\u206F\u20B9\u2212]/g, "");
}

function parseDataUrl(dataUrl: string): { type: "png" | "jpg"; data: Uint8Array } | null {
  const match = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
  if (!match) return null;
  const binary = atob(match[2].replace(/\s/g, ""));
  const data = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) data[index] = binary.charCodeAt(index);
  return { type: match[1].toLowerCase() === "png" ? "png" : "jpg", data };
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = sanitize(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) current = next;
    else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function draw(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  color = ink,
) {
  const clean = sanitize(text);
  if (!clean) return;
  page.drawText(clean, { x, y, size, font, color });
}

function money(value: number, blank: boolean | undefined): string {
  if (blank) return "";
  return formatInr(value);
}

export async function buildPdf(slip: SlipView, fonts: PdfFonts, created = new Date()): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`Salary slip ${slip.periodLabel} ${slip.employeeName}`.trim());
  pdf.setAuthor(slip.companyName || "PaySlip Desk");
  pdf.setCreator("PaySlip Desk");
  pdf.setCreationDate(created);
  pdf.setModificationDate(created);
  const regular = await pdf.embedFont(fonts.regular, { subset: true });
  const bold = await pdf.embedFont(fonts.bold, { subset: true });

  let logo: PDFImage | null = null;
  if (slip.logoDataUrl) {
    const parsed = parseDataUrl(slip.logoDataUrl);
    if (parsed?.type === "png") logo = await pdf.embedPng(parsed.data);
    if (parsed?.type === "jpg") logo = await pdf.embedJpg(parsed.data);
  }
  let signature: PDFImage | null = null;
  if (slip.signatureDataUrl) {
    const parsed = parseDataUrl(slip.signatureDataUrl);
    if (parsed?.type === "png") signature = await pdf.embedPng(parsed.data);
    if (parsed?.type === "jpg") signature = await pdf.embedJpg(parsed.data);
  }

  const page = pdf.addPage([595.28, 841.89]);
  const left = 36;
  const right = 559;
  const width = right - left;
  page.drawRectangle({ x: 0, y: 821, width: 595.28, height: 21, color: navy });
  draw(page, "Salary slip", left, 827, bold, 11, white);
  draw(page, slip.periodLabel || "Pay period", right - bold.widthOfTextAtSize(slip.periodLabel || "Pay period", 11), 827, bold, 11, white);

  let y = 796;
  if (logo) {
    const scale = Math.min(64 / logo.width, 64 / logo.height, 1);
    const w = logo.width * scale;
    const h = logo.height * scale;
    page.drawImage(logo, { x: right - w, y: y - h + 8, width: w, height: h });
  }
  const titleWidth = logo ? width - 80 : width;
  const company = slip.companyName || (slip.blank ? "Company name" : "");
  draw(page, company, left, y, bold, 16, navy);
  y -= 16;
  for (const addressLine of wrap(slip.companyAddress, regular, 9, titleWidth).slice(0, 3)) {
    draw(page, addressLine, left, y, regular, 9, muted);
    y -= 12;
  }
  y -= 8;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.6, color: line });
  y -= 18;

  const facts: Array<[string, string]> = [
    ["Employee", slip.employeeName],
    ["Employee ID", slip.employeeId],
    ["Designation", slip.designation],
    ["Department", slip.department],
    ["PAN", slip.pan],
    ["UAN", slip.uan],
    ["Bank account", slip.bankMasked],
    ["Days paid / LOP", `${slip.daysPaid} paid, ${slip.lopDays} LOP, ${slip.workingDays} working`],
  ];
  if (slip.esic) facts.push(["ESIC IP", slip.esic]);
  if (slip.ifsc) facts.push(["IFSC", slip.ifsc]);
  if (slip.paymentMode) facts.push(["Payment mode", slip.paymentMode]);
  if (slip.dateOfJoining) facts.push(["Date of joining", slip.dateOfJoining]);
  if (slip.payDate) facts.push(["Pay date", slip.payDate]);

  const colW = width / 2;
  facts.forEach((fact, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = left + column * colW;
    const rowY = y - row * 16;
    draw(page, fact[0], x, rowY, regular, 8, muted);
    draw(page, fact[1] || "—", x + 78, rowY, bold, 9);
  });
  y -= Math.ceil(facts.length / 2) * 16 + 12;

  const showYtd = slip.showYtd && !slip.blank;
  page.drawRectangle({ x: left, y: y - 4, width, height: 16, color: navy });
  if (showYtd) {
    draw(page, "Earnings", left + 6, y, bold, 8, white);
    draw(page, "Amount", left + 150, y, bold, 8, white);
    draw(page, "YTD", left + 210, y, bold, 8, white);
    draw(page, "Deductions", left + width / 2 + 6, y, bold, 8, white);
    draw(page, "Amount", left + width / 2 + 140, y, bold, 8, white);
    draw(page, "YTD", right - 36, y, bold, 8, white);
  } else {
    draw(page, "Earnings", left + 6, y, bold, 9, white);
    draw(page, "Amount (₹)", left + width / 2 - 70, y, bold, 9, white);
    draw(page, "Deductions", left + width / 2 + 6, y, bold, 9, white);
    draw(page, "Amount (₹)", right - 70, y, bold, 9, white);
  }
  y -= 20;

  const count = Math.max(slip.earnings.length, slip.deductions.length);
  for (let index = 0; index < count; index += 1) {
    if (index % 2 === 0) {
      page.drawRectangle({ x: left, y: y - 4, width, height: 16, color: paper });
    }
    const earning = slip.earnings[index];
    const deduction = slip.deductions[index];
    if (earning) {
      draw(page, earning.label, left + 6, y, regular, 9);
      const amount = money(earning.amount, slip.blank);
      draw(page, amount, left + width / 2 - 8 - regular.widthOfTextAtSize(amount, 9), y, regular, 9);
      if (showYtd) {
        const ytdText = formatInr(earning.ytd);
        draw(page, ytdText, left + 248 - regular.widthOfTextAtSize(ytdText, 8), y, regular, 8, muted);
      }
    }
    if (deduction) {
      const x = left + width / 2 + 6;
      draw(page, deduction.label, x, y, regular, 9);
      const amount = money(deduction.amount, slip.blank);
      draw(page, amount, right - 8 - regular.widthOfTextAtSize(amount, 9), y, regular, 9);
    }
    y -= 16;
  }

  y -= 10;
  const boxTop = y;
  const boxHeight = 42;
  page.drawRectangle({ x: left, y: boxTop - boxHeight, width, height: boxHeight, color: paper });
  draw(page, "Gross earnings", left + 6, boxTop - 14, regular, 8, muted);
  draw(page, slip.blank ? "" : `₹ ${formatInr(slip.gross)}`, left + 6, boxTop - 30, bold, 11);
  draw(page, "Total deductions", left + 180, boxTop - 14, regular, 8, muted);
  draw(page, slip.blank ? "" : `₹ ${formatInr(slip.totalDeductions)}`, left + 180, boxTop - 30, bold, 11);
  draw(page, "Net pay", left + 360, boxTop - 14, regular, 8, muted);
  draw(page, slip.blank ? "" : `₹ ${formatInr(slip.net)}`, left + 360, boxTop - 32, bold, 12, navy);
  y = boxTop - boxHeight - 18;

  draw(page, "Net pay in words", left, y, regular, 8, muted);
  y -= 14;
  const wordLines = slip.blank
    ? ["Rupees"]
    : wrap(slip.words, bold, 11, width);
  for (const wordLine of wordLines) {
    draw(page, wordLine, left, y, bold, 11);
    y -= 14;
  }
  if (slip.blank) {
    page.drawLine({ start: { x: left + 52, y: y + 12 }, end: { x: right, y: y + 12 }, thickness: 0.6, color: line });
  }
  if (showYtd) {
    y -= 4;
    draw(
      page,
      `Year to date — gross ₹ ${formatInr(slip.grossYtd)}, deductions ₹ ${formatInr(slip.deductionsYtd)}, net ₹ ${formatInr(slip.netYtd)}`,
      left,
      y,
      regular,
      8,
      muted,
    );
    y -= 14;
  }

  y = Math.min(y - 28, 120);
  if (signature) {
    const scale = Math.min(90 / signature.width, 36 / signature.height, 1);
    page.drawImage(signature, {
      x: right - signature.width * scale,
      y: y,
      width: signature.width * scale,
      height: signature.height * scale,
    });
  }
  page.drawLine({ start: { x: right - 160, y }, end: { x: right, y }, thickness: 0.6, color: line });
  draw(page, slip.signatoryName || "Authorised signatory", right - 160, y - 14, regular, 9);
  if (slip.signatoryTitle) draw(page, slip.signatoryTitle, right - 160, y - 26, regular, 8, muted);
  const note =
    "Computer-generated salary slip. Issue only from authorised payroll records, for real employment. This is not a government certificate.";
  wrap(note, regular, 8, 340).forEach((noteLine, index) => {
    draw(page, noteLine, left, 56 - index * 10, regular, 8, muted);
  });

  return pdf.save();
}
