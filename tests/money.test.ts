import { describe, expect, it } from "vitest";
import { formatInr, round2, sumNumbers } from "@/lib/money";

describe("rupee formatting", () => {
  it("groups digits the Indian way", () => {
    expect(formatInr(0)).toBe("0.00");
    expect(formatInr(1800)).toBe("1,800.00");
    expect(formatInr(1234567)).toBe("12,34,567.00");
    expect(formatInr(1234567.5)).toBe("12,34,567.50");
    expect(formatInr(-2500)).toBe("-2,500.00");
  });

  it("rounds half-up to paise before adding", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(10.996)).toBe(11);
    expect(sumNumbers([0.1, 0.2])).toBe(0.3);
    expect(sumNumbers([40000, 16000, 1600, 8400])).toBe(66000);
  });
});
