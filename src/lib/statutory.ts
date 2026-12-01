import { round2 } from "./money";

/**
 * Professional-tax presets reviewed in December 2026.
 * These are payroll estimates. Match the challan before you issue a slip.
 *
 * Maharashtra: Schedule I from 1 April 2023 (men and women differ).
 * Karnataka: nil below ₹25,000; ₹200, and ₹300 in February, from 1 April 2025.
 * West Bengal: Notification 1607-F.T. dated 16 September 2026, from 1 October 2026.
 * Gujarat: ₹200 from ₹12,000, as published by the Ahmedabad municipal corporation from 1 April 2022.
 * Telangana: First Schedule of the Telangana Tax on Professions Act, 1987.
 * Andhra Pradesh: the same published bands (nil / ₹150 / ₹200). Confirm on the AP portal.
 * Tamil Nadu: Greater Chennai Corporation half-yearly schedule. The figure here is one-sixth of that half-year tax.
 * Odisha: the profession-tax Act was repealed from 1 April 2026.
 * Delhi, Haryana, Uttar Pradesh, Rajasthan, Uttarakhand and Himachal Pradesh do not levy this tax on salaries.
 */
export const PT_PRESETS = [
  { id: "", label: "I'll type the amount" },
  { id: "MH-M", label: "Maharashtra — men and others" },
  { id: "MH-W", label: "Maharashtra — women" },
  { id: "KA", label: "Karnataka" },
  { id: "WB", label: "West Bengal (from October 2026)" },
  { id: "GJ", label: "Gujarat" },
  { id: "TS", label: "Telangana" },
  { id: "AP", label: "Andhra Pradesh" },
  { id: "TN-CHN", label: "Tamil Nadu — Greater Chennai (half-year ÷ 6)" },
  { id: "NONE", label: "No professional tax (Delhi, Haryana, UP, Rajasthan, Uttarakhand, HP)" },
  { id: "OD", label: "Odisha — repealed from April 2026" },
] as const;

export type PtPreset = (typeof PT_PRESETS)[number]["id"];

export const PF_RATE = 0.12;
/** Statutory EPF wage ceiling from 17 September 2026. It was ₹15,000 before that. */
export const PF_CEILING_CURRENT = 25_000;
export const PF_CEILING_BEFORE_SEP_2026 = 15_000;
export const ESI_EMPLOYEE_RATE = 0.0075;
export const ESI_GROSS_CEILING = 21_000;

export function pfEmployee(
  basic: number,
  options: { enabled: boolean; capEnabled: boolean; cap: number; rate?: number },
): number {
  if (!options.enabled) return 0;
  const safeBasic = Math.max(0, Number.isFinite(basic) ? basic : 0);
  const cap = Math.max(0, Number.isFinite(options.cap) ? options.cap : 0);
  const wages = options.capEnabled ? Math.min(safeBasic, cap) : safeBasic;
  return round2(wages * (options.rate ?? PF_RATE));
}

/** Employee share only. Returns 0 when auto-calc is on and gross is above the ceiling. */
export function esiEmployee(
  gross: number,
  enabled: boolean,
  threshold = ESI_GROSS_CEILING,
  rate = ESI_EMPLOYEE_RATE,
): number {
  if (!enabled) return 0;
  const safeGross = Number.isFinite(gross) ? gross : 0;
  if (safeGross < 0) return 0;
  if (safeGross > threshold) return 0;
  return round2(safeGross * rate);
}

export function professionalTax(preset: PtPreset, monthlyGross: number, month: number): number | null {
  if (!preset) return null;
  const gross = round2(Number.isFinite(monthlyGross) ? monthlyGross : 0);
  const february = month === 2;

  switch (preset) {
    case "NONE":
    case "OD":
      return 0;
    case "MH-M":
      if (gross <= 7_500) return 0;
      if (gross <= 10_000) return 175;
      return february ? 300 : 200;
    case "MH-W":
      if (gross <= 25_000) return 0;
      return february ? 300 : 200;
    case "KA":
      if (gross < 25_000) return 0;
      return february ? 300 : 200;
    case "WB":
      if (gross <= 20_000) return 0;
      if (gross <= 30_000) return 100;
      if (gross <= 50_000) return 140;
      if (gross <= 100_000) return 170;
      return 208;
    case "GJ":
      return gross >= 12_000 ? 200 : 0;
    case "TS":
    case "AP":
      if (gross <= 15_000) return 0;
      if (gross <= 20_000) return 150;
      return 200;
    case "TN-CHN": {
      const halfYearIncome = gross * 6;
      let halfYearTax = 0;
      if (halfYearIncome <= 21_000) halfYearTax = 0;
      else if (halfYearIncome <= 30_000) halfYearTax = 180;
      else if (halfYearIncome <= 45_000) halfYearTax = 425;
      else if (halfYearIncome <= 60_000) halfYearTax = 930;
      else if (halfYearIncome <= 75_000) halfYearTax = 1_025;
      else halfYearTax = 1_250;
      return round2(halfYearTax / 6);
    }
    default:
      return null;
  }
}

export function ptPresetNote(preset: PtPreset): string {
  switch (preset) {
    case "MH-M":
      return "Maharashtra, men and others: nil up to ₹7,500, ₹175 up to ₹10,000, then ₹200 (₹300 in February). Women have a higher nil band — use the women preset if it applies.";
    case "MH-W":
      return "Maharashtra, women: nil up to ₹25,000 a month, then ₹200 (₹300 in February), from the 1 April 2023 schedule.";
    case "KA":
      return "Karnataka: nil below ₹25,000. From ₹25,000, ₹200 a month and ₹300 in February (from 1 April 2025).";
    case "WB":
      return "West Bengal from 1 October 2026 (notification 1607-F.T.): nil to ₹20,000, then ₹100, ₹140, ₹170 and ₹208. Do not use this table for months before October 2026.";
    case "GJ":
      return "Gujarat: ₹200 a month from ₹12,000. Nil below that. No separate February amount.";
    case "TS":
      return "Telangana: nil up to ₹15,000, ₹150 up to ₹20,000, ₹200 above that.";
    case "AP":
      return "Andhra Pradesh: nil up to ₹15,000, ₹150 up to ₹20,000, ₹200 above that. Confirm the current schedule before you deduct.";
    case "TN-CHN":
      return "Greater Chennai Corporation charges professional tax half-yearly. This estimate is one-sixth of that half-year amount, so a monthly slip has a figure. The challan may collect the full half-year instead. Other Tamil Nadu local bodies set their own rates.";
    case "NONE":
      return "These states do not levy professional tax on salaries. The amount is set to zero. Punjab has a separate state development tax — type that if it applies.";
    case "OD":
      return "Odisha repealed profession tax from 1 April 2026. This preset enters zero. Do not use it for a month before April 2026.";
    default:
      return "Type the professional tax from your state slab. The amount is always editable.";
  }
}
