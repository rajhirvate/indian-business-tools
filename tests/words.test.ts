import { describe, expect, it } from "vitest";
import { amountInWords, twoDigitWord } from "@/lib/words";

describe("amount in words", () => {
  it("reads whole rupees with lakh and crore", () => {
    expect(amountInWords(0)).toBe("Rupees Zero Only");
    expect(amountInWords(1)).toBe("Rupees One Only");
    expect(amountInWords(15)).toBe("Rupees Fifteen Only");
    expect(amountInWords(21)).toBe("Rupees Twenty One Only");
    expect(amountInWords(100)).toBe("Rupees One Hundred Only");
    expect(amountInWords(101)).toBe("Rupees One Hundred One Only");
    expect(amountInWords(115)).toBe("Rupees One Hundred Fifteen Only");
    expect(amountInWords(1000)).toBe("Rupees One Thousand Only");
    expect(amountInWords(100000)).toBe("Rupees One Lakh Only");
    expect(amountInWords(115000)).toBe("Rupees One Lakh Fifteen Thousand Only");
    expect(amountInWords(1234567)).toBe(
      "Rupees Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven Only",
    );
    expect(amountInWords(10000000)).toBe("Rupees One Crore Only");
    expect(amountInWords(60300)).toBe("Rupees Sixty Thousand Three Hundred Only");
    expect(amountInWords(25200)).toBe("Rupees Twenty Five Thousand Two Hundred Only");
    expect(amountInWords(61500)).toBe("Rupees Sixty One Thousand Five Hundred Only");
    expect(amountInWords(74300)).toBe("Rupees Seventy Four Thousand Three Hundred Only");
  });

  it("adds paise only when needed", () => {
    expect(amountInWords(0.5)).toBe("Rupees Zero and Fifty Paise Only");
    expect(amountInWords(1234567.5)).toBe(
      "Rupees Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven and Fifty Paise Only",
    );
    expect(amountInWords(101.05)).toBe("Rupees One Hundred One and Five Paise Only");
  });

  it("rounds to the nearest paisa", () => {
    expect(amountInWords(1.005)).toBe("Rupees One and One Paise Only");
    expect(amountInWords(10.996)).toBe("Rupees Eleven Only");
  });

  it("does not spell a negative net as a cheque", () => {
    expect(amountInWords(-5)).toBe("Net pay is negative. Check earnings and deductions.");
    expect(amountInWords(Number.NaN)).toBe("");
  });

  it("builds the 0–99 list the Excel sheet uses", () => {
    expect(twoDigitWord(0)).toBe("");
    expect(twoDigitWord(11)).toBe("Eleven");
    expect(twoDigitWord(40)).toBe("Forty");
    expect(twoDigitWord(99)).toBe("Ninety Nine");
  });
});
