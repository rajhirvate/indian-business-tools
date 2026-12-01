import { describe, expect, it } from "vitest";
import {
  ESI_GROSS_CEILING,
  PF_CEILING_BEFORE_SEP_2026,
  PF_CEILING_CURRENT,
  esiEmployee,
  pfEmployee,
  professionalTax,
} from "@/lib/statutory";

describe("PF helper", () => {
  it("is 12% of basic, with an optional wage cap", () => {
    expect(
      pfEmployee(40000, { enabled: true, capEnabled: true, cap: PF_CEILING_CURRENT }),
    ).toBe(3000);
    expect(
      pfEmployee(40000, { enabled: true, capEnabled: true, cap: PF_CEILING_BEFORE_SEP_2026 }),
    ).toBe(1800);
    expect(pfEmployee(10000, { enabled: true, capEnabled: true, cap: 15000 })).toBe(1200);
    expect(pfEmployee(20000, { enabled: true, capEnabled: false, cap: 15000 })).toBe(2400);
    expect(pfEmployee(40000, { enabled: false, capEnabled: true, cap: 25000 })).toBe(0);
  });
});

describe("ESI helper", () => {
  it("is 0.75% of gross at or under the ceiling, else zero", () => {
    expect(esiEmployee(20000, true)).toBe(150);
    expect(esiEmployee(ESI_GROSS_CEILING, true)).toBe(157.5);
    expect(esiEmployee(21000.01, true)).toBe(0);
    expect(esiEmployee(66000, true)).toBe(0);
    expect(esiEmployee(20000, false)).toBe(0);
  });
});

describe("professional tax presets", () => {
  it("follows Maharashtra, including February and the women's band", () => {
    expect(professionalTax("MH-M", 7500, 3)).toBe(0);
    expect(professionalTax("MH-M", 7501, 3)).toBe(175);
    expect(professionalTax("MH-M", 10000, 3)).toBe(175);
    expect(professionalTax("MH-M", 10001, 3)).toBe(200);
    expect(professionalTax("MH-M", 66000, 2)).toBe(300);
    expect(professionalTax("MH-W", 25000, 3)).toBe(0);
    expect(professionalTax("MH-W", 25001, 3)).toBe(200);
    expect(professionalTax("MH-W", 40000, 2)).toBe(300);
  });

  it("follows Karnataka, West Bengal, Gujarat and Telangana", () => {
    expect(professionalTax("KA", 24999, 3)).toBe(0);
    expect(professionalTax("KA", 25000, 3)).toBe(200);
    expect(professionalTax("KA", 25000, 2)).toBe(300);
    expect(professionalTax("WB", 20000, 10)).toBe(0);
    expect(professionalTax("WB", 20001, 10)).toBe(100);
    expect(professionalTax("WB", 35000, 10)).toBe(140);
    expect(professionalTax("WB", 80000, 10)).toBe(170);
    expect(professionalTax("WB", 120000, 10)).toBe(208);
    expect(professionalTax("GJ", 11999, 3)).toBe(0);
    expect(professionalTax("GJ", 12000, 3)).toBe(200);
    expect(professionalTax("TS", 15000, 3)).toBe(0);
    expect(professionalTax("TS", 15000.5, 3)).toBe(150);
    expect(professionalTax("TS", 20000, 3)).toBe(150);
    expect(professionalTax("AP", 25000, 3)).toBe(200);
  });

  it("estimates Greater Chennai as one-sixth of the half-year tax", () => {
    expect(professionalTax("TN-CHN", 40000, 3)).toBe(208.33);
    expect(professionalTax("TN-CHN", 3000, 3)).toBe(0);
  });

  it("is zero where the state does not levy the tax", () => {
    expect(professionalTax("NONE", 80000, 3)).toBe(0);
    expect(professionalTax("OD", 80000, 4)).toBe(0);
    expect(professionalTax("", 80000, 3)).toBeNull();
  });
});
