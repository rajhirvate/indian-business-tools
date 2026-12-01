const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

/** 0 returns an empty string. 1–99 return Indian English words. */
export function twoDigitWord(n: number): string {
  const value = Math.floor(Math.abs(n));
  if (value <= 0 || value > 99) return value === 0 ? "" : "";
  if (value < 20) return ONES[value] ?? "";
  const ten = TENS[Math.floor(value / 10)] ?? "";
  const one = ONES[value % 10] ?? "";
  return one ? `${ten} ${one}` : ten;
}

function under1000(n: number): string {
  const value = Math.floor(Math.abs(n));
  if (value <= 0) return "";
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const parts: string[] = [];
  if (hundreds) parts.push(`${ONES[hundreds]} Hundred`);
  if (rest) parts.push(twoDigitWord(rest));
  return parts.join(" ");
}

function integerWords(n: number): string {
  if (n === 0) return "Zero";
  let remaining = Math.floor(Math.abs(n));
  const parts: string[] = [];
  const arab = Math.floor(remaining / 1_000_000_000);
  remaining %= 1_000_000_000;
  const crore = Math.floor(remaining / 10_000_000);
  remaining %= 10_000_000;
  const lakh = Math.floor(remaining / 100_000);
  remaining %= 100_000;
  const thousand = Math.floor(remaining / 1_000);
  remaining %= 1_000;
  if (arab) parts.push(`${under1000(arab)} Arab`);
  if (crore) parts.push(`${under1000(crore)} Crore`);
  if (lakh) parts.push(`${twoDigitWord(lakh)} Lakh`);
  if (thousand) parts.push(`${under1000(thousand)} Thousand`);
  if (remaining) parts.push(under1000(remaining));
  return parts.join(" ");
}

/**
 * Indian English amount in words, using lakh and crore.
 * Paise are included only when the amount is not a whole rupee.
 * A negative figure is refused as a sentence, so a slip does not read as a cheque.
 */
export function amountInWords(amount: number): string {
  if (!Number.isFinite(amount)) return "";
  if (amount < 0) return "Net pay is negative. Check earnings and deductions.";
  const totalPaise = Math.round(amount * 100 + 1e-8);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  const rupeeWords = rupees === 0 ? "Zero" : integerWords(rupees);
  let text = `Rupees ${rupeeWords}`;
  if (paise > 0) text += ` and ${twoDigitWord(paise)} Paise`;
  text += " Only";
  return text;
}
