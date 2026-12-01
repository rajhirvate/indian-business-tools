import { describe, expect, it } from "vitest";
import { gstOnLine, summariseGst } from "@/lib/gst";

describe("GST math", () => {
  it("adds GST and splits it intra-state", () => {
    const line = gstOnLine(10000, 18, "add", "intra");
    expect(line.taxable).toBe(10000);
    expect(line.gst).toBe(1800);
    expect(line.total).toBe(11800);
    expect(line.cgst).toBe(900);
    expect(line.sgst).toBe(900);
    expect(line.igst).toBe(0);
  });

  it("charges the whole tax as IGST between states", () => {
    const line = gstOnLine(10000, 18, "add", "inter");
    expect(line.igst).toBe(1800);
    expect(line.cgst).toBe(0);
    expect(line.sgst).toBe(0);
  });

  it("removes GST from an inclusive amount", () => {
    const line = gstOnLine(1180, 18, "remove", "intra");
    expect(line.total).toBe(1180);
    expect(line.taxable).toBe(1000);
    expect(line.gst).toBe(180);
    expect(line.cgst + line.sgst).toBe(180);
  });

  it("handles the special 0.25% rate and a zero rate", () => {
    expect(gstOnLine(1000, 0.25, "add", "intra").gst).toBe(2.5);
    expect(gstOnLine(1000, 0, "add", "inter").total).toBe(1000);
  });

  it("keeps an odd paisa on one half of an intra-state split", () => {
    const line = gstOnLine(100.05, 18, "add", "intra");
    expect(line.gst).toBe(18.01);
    expect(roundSum(line.cgst, line.sgst)).toBe(18.01);
  });

  it("removes GST when the inclusive amount does not divide cleanly", () => {
    const line = gstOnLine(999, 18, "remove", "intra");
    expect(line.total).toBe(999);
    expect(roundSum(line.taxable, line.gst)).toBe(999);
  });

  it("totals several lines, including a custom rate", () => {
    const summary = summariseGst(
      [
        { id: "a", description: "Consulting", amount: 10000, rate: 18 },
        { id: "b", description: "Filing", amount: 2000, rate: 7.5 },
      ],
      "add",
      "intra",
    );
    expect(summary.taxable).toBe(12000);
    expect(summary.gst).toBe(1800 + 150);
    expect(summary.total).toBe(12000 + 1950);
    expect(summary.cgst + summary.sgst).toBe(summary.gst);
    expect(summary.words).toBe("Rupees Thirteen Thousand Nine Hundred Fifty Only");
  });
});

function roundSum(a: number, b: number): number {
  return Math.round((a + b) * 100) / 100;
}
