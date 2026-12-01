import { round2, sumNumbers } from "./money";
import { esiEmployee, pfEmployee, professionalTax, type PtPreset } from "./statutory";
import { amountInWords } from "./words";

export type PayLine = {
  id: string;
  key?: "basic" | "hra" | "conveyance" | "special" | "pf" | "esi" | "pt" | "tds";
  label: string;
  amount: number;
  ytd: number;
  custom?: boolean;
};

export type SalaryInput = {
  companyName: string;
  companyAddress: string;
  logoDataUrl: string | null;
  signatureDataUrl: string | null;
  signatoryName: string;
  signatoryTitle: string;
  employeeName: string;
  employeeId: string;
  designation: string;
  department: string;
  pan: string;
  uan: string;
  esic: string;
  bankAccount: string;
  ifsc: string;
  paymentMode: string;
  dateOfJoining: string;
  payDate: string;
  payMonth: number;
  payYear: number;
  workingDays: number;
  daysPaid: number;
  lopDays: number;
  earnings: PayLine[];
  deductions: PayLine[];
  showYtd: boolean;
  autoPf: boolean;
  pfCapEnabled: boolean;
  pfWageCap: number;
  autoEsi: boolean;
  ptPreset: PtPreset;
  ptManual: boolean;
};

export type SlipLine = { label: string; amount: number; ytd: number };

export type SlipView = {
  companyName: string;
  companyAddress: string;
  logoDataUrl: string | null;
  signatureDataUrl: string | null;
  signatoryName: string;
  signatoryTitle: string;
  employeeName: string;
  employeeId: string;
  designation: string;
  department: string;
  pan: string;
  uan: string;
  esic: string;
  bankMasked: string;
  ifsc: string;
  paymentMode: string;
  dateOfJoining: string;
  payDate: string;
  periodLabel: string;
  workingDays: number;
  daysPaid: number;
  lopDays: number;
  earnings: SlipLine[];
  deductions: SlipLine[];
  gross: number;
  totalDeductions: number;
  net: number;
  words: string;
  showYtd: boolean;
  grossYtd: number;
  deductionsYtd: number;
  netYtd: number;
  blank?: boolean;
};

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function periodLabel(month: number, year: number): string {
  const name = MONTHS[month - 1] ?? "";
  if (!name) return String(year || "");
  return `${name} ${year}`;
}

export function maskAccount(account: string): string {
  const compact = account.replace(/\s+/g, "");
  if (!compact) return "";
  if (compact.length <= 4) return compact;
  return `XXXXXX${compact.slice(-4)}`;
}

export function lineAmount(lines: PayLine[], key: PayLine["key"]): number {
  return lines.find((line) => line.key === key)?.amount ?? 0;
}

export function grossEarnings(earnings: Pick<PayLine, "amount">[]): number {
  return sumNumbers(earnings.map((line) => line.amount));
}

export function applyStatutory(input: SalaryInput): SalaryInput {
  const earnings = input.earnings.map((line) => ({ ...line }));
  const basic = lineAmount(earnings, "basic");
  const gross = grossEarnings(earnings);
  const pf = pfEmployee(basic, {
    enabled: input.autoPf,
    capEnabled: input.pfCapEnabled,
    cap: input.pfWageCap,
  });
  const esi = esiEmployee(gross, input.autoEsi);
  const pt =
    input.ptManual || !input.ptPreset ? null : professionalTax(input.ptPreset, gross, input.payMonth);

  const deductions = input.deductions.map((line) => {
    if (line.key === "pf" && input.autoPf) return { ...line, amount: pf };
    if (line.key === "esi" && input.autoEsi) return { ...line, amount: esi };
    if (line.key === "pt" && pt !== null) return { ...line, amount: pt };
    return { ...line };
  });

  return { ...input, earnings, deductions };
}

export type SalaryTotals = {
  gross: number;
  totalDeductions: number;
  net: number;
  grossYtd: number;
  deductionsYtd: number;
  netYtd: number;
  words: string;
};

export function computeSalary(input: Pick<SalaryInput, "earnings" | "deductions">): SalaryTotals {
  const gross = grossEarnings(input.earnings);
  const totalDeductions = sumNumbers(input.deductions.map((line) => line.amount));
  const net = round2(gross - totalDeductions);
  const grossYtd = sumNumbers(input.earnings.map((line) => line.ytd));
  const deductionsYtd = sumNumbers(input.deductions.map((line) => line.ytd));
  const netYtd = round2(grossYtd - deductionsYtd);
  return {
    gross,
    totalDeductions,
    net,
    grossYtd,
    deductionsYtd,
    netYtd,
    words: amountInWords(net),
  };
}

export function toSlipView(input: SalaryInput): SlipView {
  const totals = computeSalary(input);
  const mapLine = (line: PayLine): SlipLine => ({
    label: line.label.trim() || "—",
    amount: round2(line.amount),
    ytd: round2(line.ytd),
  });
  return {
    companyName: input.companyName.trim(),
    companyAddress: input.companyAddress.trim(),
    logoDataUrl: input.logoDataUrl,
    signatureDataUrl: input.signatureDataUrl,
    signatoryName: input.signatoryName.trim(),
    signatoryTitle: input.signatoryTitle.trim(),
    employeeName: input.employeeName.trim(),
    employeeId: input.employeeId.trim(),
    designation: input.designation.trim(),
    department: input.department.trim(),
    pan: input.pan.trim().toUpperCase(),
    uan: input.uan.trim(),
    esic: input.esic.trim(),
    bankMasked: maskAccount(input.bankAccount),
    ifsc: input.ifsc.trim().toUpperCase(),
    paymentMode: input.paymentMode.trim(),
    dateOfJoining: input.dateOfJoining.trim(),
    payDate: input.payDate.trim(),
    periodLabel: periodLabel(input.payMonth, input.payYear),
    workingDays: input.workingDays,
    daysPaid: input.daysPaid,
    lopDays: input.lopDays,
    earnings: input.earnings.map(mapLine),
    deductions: input.deductions.map(mapLine),
    ...totals,
    showYtd: input.showYtd,
  };
}

export function presentSlip(input: SalaryInput): SlipView {
  return toSlipView(applyStatutory(input));
}

export function attendanceWarning(workingDays: number, daysPaid: number, lopDays: number): string | null {
  if (!Number.isFinite(workingDays) || workingDays <= 0) {
    return "Enter the working days in this pay period.";
  }
  if (daysPaid < 0 || lopDays < 0) return "Days paid and loss of pay cannot be negative.";
  if (daysPaid + lopDays > workingDays + 0.001) {
    return "Days paid plus loss of pay is more than the working days.";
  }
  return null;
}

export function slipFilename(employeeName: string, month: number, year: number, extension: string): string {
  const safe = (employeeName.trim() || "Employee")
    .replace(/[^\w]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  const mon = MONTH_SHORT[month - 1] ?? "Pay";
  return `${safe || "Employee"}_SalarySlip_${mon}${year}.${extension}`;
}
