import { slipFilename, type SlipView } from "./salary";

function saveFile(bytes: Uint8Array, filename: string, type: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function fontBytes(name: string): Promise<Uint8Array> {
  const response = await fetch(`/fonts/${name}`);
  if (!response.ok) throw new Error("The PDF font could not be loaded.");
  return new Uint8Array(await response.arrayBuffer());
}

export async function downloadSalaryPdf(slip: SlipView, month: number, year: number) {
  const [{ buildPdf }, regular, bold] = await Promise.all([
    import("@/lib/pdfSlip"),
    fontBytes("NotoSans-Regular.ttf"),
    fontBytes("NotoSans-Bold.ttf"),
  ]);
  const bytes = await buildPdf(slip, { regular, bold });
  saveFile(bytes, slipFilename(slip.employeeName, month, year, "pdf"), "application/pdf");
}

export async function downloadSalaryDocx(slip: SlipView, month: number, year: number) {
  const { buildDocx } = await import("@/lib/docxSlip");
  const bytes = await buildDocx(slip);
  saveFile(
    bytes,
    slipFilename(slip.employeeName, month, year, "docx"),
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  );
}

export async function downloadSalaryXlsx(slip: SlipView, month: number, year: number) {
  const { buildFilledWorkbook, workbookToBytes } = await import("@/lib/salaryWorkbook");
  const bytes = await workbookToBytes(buildFilledWorkbook(slip));
  saveFile(
    bytes,
    slipFilename(slip.employeeName, month, year, "xlsx"),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}
