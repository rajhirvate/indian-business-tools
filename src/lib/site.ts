/**
 * Site name and canonical base URL live here.
 * Rename the product, or set NEXT_PUBLIC_SITE_URL, without hunting through pages.
 */
const DEFAULT_SITE_URL = "https://indian-business-tools.vercel.app";

function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  return raw.replace(/\/$/, "");
}

export const siteConfig = {
  name: "PaySlip Desk",
  description:
    "Free Indian salary slip maker and GST calculator. Payslips and tax totals are worked out in your browser.",
  url: siteUrl(),
  contactEmail: "hello@payslipdesk.example",
  locale: "en-IN",
  lastReviewed: "December 2026",
} as const;

export const publicPaths = [
  "/",
  "/salary-slip-format",
  "/salary-slip-format-in-excel",
  "/salary-slip-format-word",
  "/salary-slip-format-pdf",
  "/basic-payslip-format",
  "/salary-slip-format-in-india",
  "/how-to-make-a-salary-slip",
  "/gst-calculator",
  "/about",
  "/privacy",
  "/contact",
] as const;
