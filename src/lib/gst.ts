import { round2, sumNumbers } from "./money";
import { amountInWords } from "./words";

export const GST_RATES = [0, 0.25, 1.5, 3, 5, 12, 18, 28, 40] as const;

export type GstMode = "add" | "remove";
export type GstSupply = "intra" | "inter";

export type GstLineInput = {
  id: string;
  description: string;
  amount: number;
  rate: number;
};

export type GstLineResult = {
  id: string;
  description: string;
  rate: number;
  taxable: number;
  gst: number;
  total: number;
  cgst: number;
  sgst: number;
  igst: number;
};

export type GstSummary = {
  lines: GstLineResult[];
  taxable: number;
  gst: number;
  total: number;
  cgst: number;
  sgst: number;
  igst: number;
  words: string;
};

/**
 * Add GST: amount is the taxable value.
 * Remove GST: amount already includes GST.
 * Intra-state tax is split into CGST and SGST. Any odd paisa stays on CGST
 * so the two halves still add up to the tax. Inter-state tax is all IGST.
 */
export function gstOnLine(
  amount: number,
  rate: number,
  mode: GstMode,
  supply: GstSupply,
): Omit<GstLineResult, "id" | "description"> {
  const safeRate = Number.isFinite(rate) ? Math.max(0, rate) : 0;
  const safeAmount = round2(Number.isFinite(amount) ? amount : 0);
  let taxable: number;
  let gst: number;
  let total: number;
  if (mode === "add") {
    taxable = safeAmount;
    gst = round2((taxable * safeRate) / 100);
    total = round2(taxable + gst);
  } else {
    total = safeAmount;
    const divisor = 1 + safeRate / 100;
    taxable = divisor === 0 ? 0 : round2(total / divisor);
    gst = round2(total - taxable);
  }
  if (supply === "inter") {
    return { rate: safeRate, taxable, gst, total, cgst: 0, sgst: 0, igst: gst };
  }
  const cgst = round2(gst / 2);
  const sgst = round2(gst - cgst);
  return { rate: safeRate, taxable, gst, total, cgst, sgst, igst: 0 };
}

export function summariseGst(lines: GstLineInput[], mode: GstMode, supply: GstSupply): GstSummary {
  const results = lines.map((line) => ({
    id: line.id,
    description: line.description.trim() || "Item",
    ...gstOnLine(line.amount, line.rate, mode, supply),
  }));
  const taxable = sumNumbers(results.map((line) => line.taxable));
  const gst = sumNumbers(results.map((line) => line.gst));
  const total = sumNumbers(results.map((line) => line.total));
  const cgst = sumNumbers(results.map((line) => line.cgst));
  const sgst = sumNumbers(results.map((line) => line.sgst));
  const igst = sumNumbers(results.map((line) => line.igst));
  return {
    lines: results,
    taxable,
    gst,
    total,
    cgst,
    sgst,
    igst,
    words: amountInWords(Math.max(0, total)),
  };
}

export function gstSummaryText(summary: GstSummary, mode: GstMode, supply: GstSupply): string {
  const lines = summary.lines.map((line) => {
    return `${line.description}: taxable ₹${line.taxable.toFixed(2)}, GST ${line.rate}% ₹${line.gst.toFixed(2)}, line total ₹${line.total.toFixed(2)}`;
  });
  const split =
    supply === "inter"
      ? `IGST ₹${summary.igst.toFixed(2)}`
      : `CGST ₹${summary.cgst.toFixed(2)}, SGST ₹${summary.sgst.toFixed(2)}`;
  return [
    mode === "add" ? "GST added on taxable value" : "GST removed from a tax-inclusive amount",
    supply === "inter" ? "Inter-state (IGST)" : "Intra-state (CGST + SGST)",
    ...lines,
    `Taxable ₹${summary.taxable.toFixed(2)}`,
    `GST ₹${summary.gst.toFixed(2)} (${split})`,
    `Invoice total ₹${summary.total.toFixed(2)}`,
    summary.words,
  ].join("\n");
}
