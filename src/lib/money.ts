/** Round half-up to paise. Non-finite values become 0. */
export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  const paise = Math.round(Math.abs(value) * 100 + 1e-8);
  return (sign * paise) / 100;
}

/** Indian digit grouping, always two decimals: 12,34,567.00 */
export function formatInr(value: number): string {
  const rounded = round2(value);
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded);
}

export function sumNumbers(values: number[]): number {
  return round2(values.reduce((total, value) => total + (Number.isFinite(value) ? value : 0), 0));
}
