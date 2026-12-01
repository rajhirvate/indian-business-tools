import { describe, expect, it } from "vitest";
import { exampleSlip } from "@/lib/sample";
import {
  applyStatutory,
  attendanceWarning,
  computeSalary,
  maskAccount,
  presentSlip,
  slipFilename,
} from "@/lib/salary";

describe("salary totals", () => {
  it("sums the worked example", () => {
    const slip = presentSlip(exampleSlip());
    expect(slip.gross).toBe(66000);
    expect(slip.deductions.find((line) => line.label.startsWith("Provident"))?.amount).toBe(3000);
    expect(slip.deductions.find((line) => line.label === "ESI")?.amount).toBe(0);
    expect(slip.deductions.find((line) => line.label === "Professional tax")?.amount).toBe(200);
    expect(slip.totalDeductions).toBe(5700);
    expect(slip.net).toBe(60300);
    expect(slip.words).toBe("Rupees Sixty Thousand Three Hundred Only");
    expect(slip.bankMasked).toBe("XXXXXX4521");
    expect(slip.periodLabel).toBe("March 2026");
  });

  it("keeps a typed PF or professional tax when auto is off", () => {
    const input = exampleSlip();
    input.autoPf = false;
    input.pfCapEnabled = true;
    input.deductions = input.deductions.map((line) =>
      line.key === "pf" ? { ...line, amount: 1500 } : line,
    );
    input.ptManual = true;
    input.deductions = input.deductions.map((line) =>
      line.key === "pt" ? { ...line, amount: 175 } : line,
    );
    const adjusted = applyStatutory(input);
    expect(adjusted.deductions.find((line) => line.key === "pf")?.amount).toBe(1500);
    expect(adjusted.deductions.find((line) => line.key === "pt")?.amount).toBe(175);
    const totals = computeSalary(adjusted);
    expect(totals.gross).toBe(66000);
    expect(totals.totalDeductions).toBe(1500 + 175 + 2500);
    expect(totals.net).toBe(66000 - 4175);
  });

  it("uses the older ₹15,000 PF cap when asked", () => {
    const input = exampleSlip();
    input.pfWageCap = 15000;
    const slip = presentSlip(input);
    expect(slip.deductions.find((line) => line.label.startsWith("Provident"))?.amount).toBe(1800);
    expect(slip.net).toBe(61500);
    expect(slip.words).toBe("Rupees Sixty One Thousand Five Hundred Only");
  });

  it("charges ESI when gross is within the ceiling", () => {
    const input = exampleSlip();
    input.earnings = input.earnings.map((line) =>
      line.key === "basic" ? { ...line, amount: 12000 } : { ...line, amount: 0 },
    );
    const slip = presentSlip(input);
    expect(slip.gross).toBe(12000);
    expect(slip.deductions.find((line) => line.label === "ESI")?.amount).toBe(90);
  });

  it("adds year-to-date columns without changing net pay", () => {
    const input = exampleSlip();
    input.showYtd = true;
    const slip = presentSlip(input);
    expect(slip.showYtd).toBe(true);
    expect(slip.grossYtd).toBe(120000 + 48000 + 4800 + 25200);
    expect(slip.net).toBe(60300);
    expect(slip.netYtd).toBe(slip.grossYtd - slip.deductionsYtd);
  });

  it("warns when paid days and loss of pay exceed working days", () => {
    expect(attendanceWarning(30, 28, 1)).toBeNull();
    expect(attendanceWarning(30, 28, 4)).toMatch(/more than the working days/);
  });

  it("masks the bank account and builds a file name", () => {
    expect(maskAccount("1234564521")).toBe("XXXXXX4521");
    expect(maskAccount("4521")).toBe("4521");
    expect(slipFilename("Ananya Sharma", 3, 2026, "pdf")).toBe("Ananya_Sharma_SalarySlip_Mar2026.pdf");
  });
});
