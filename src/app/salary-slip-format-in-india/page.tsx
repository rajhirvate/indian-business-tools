import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ComponentGuide } from "@/components/ComponentGuide";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Format in India", href: "/salary-slip-format-in-india" },
];

const faqs = [
  {
    q: "Is a salary slip compulsory in India?",
    a: "Employers issue one so the employee can see what was paid and what was deducted, and so the figure can be used for loans, visas and income-tax. Keep it consistent with the bank payment and with PF and ESI records. This site does not give a legal opinion on which Act applies to your establishment.",
  },
  {
    q: "How is a private-sector slip different from a government slip?",
    a: "A private slip is usually basic, HRA, a special allowance, employee PF, ESI if covered, professional tax and TDS. A central government slip follows the 7th Pay Commission: basic pay, dearness allowance, HRA by city class, transport allowance, and NPS rather than EPF. Do not copy a private template onto a government pay bill.",
  },
  {
    q: "What is the PF wage ceiling in 2026?",
    a: "From 17 September 2026 the statutory EPF wage ceiling is ₹25,000 a month. Before that date it was ₹15,000. Twelve percent of ₹25,000 is ₹3,000. The ceiling is about PF wages, which may not equal gross salary or even basic pay. Read the EPFO circular for the month you are paying.",
  },
  {
    q: "Which states charge professional tax?",
    a: "Many do, and the slabs differ. Maharashtra, Karnataka, West Bengal, Gujarat, Telangana, Andhra Pradesh and parts of Tamil Nadu are the ones people ask about most often. Delhi, Haryana, Uttar Pradesh, Rajasthan, Uttarakhand and Himachal Pradesh do not levy it on salaries. Odisha repealed it from 1 April 2026. The tax follows the state where the employee works.",
  },
];

export const metadata = pageMeta(
  "Salary Slip Format in India (2026): What to Show",
  "What an Indian salary slip should contain in 2026: attendance, PAN, UAN, EPF, ESI, professional tax, TDS and net pay in words.",
  "/salary-slip-format-in-india",
);

export default function IndiaFormatPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Salary slip format in India</h1>
      <p className="mt-3 text-lg leading-7 text-muted">
        What to show on a 2026 slip, in plain language. Last reviewed December 2026. Verify the deduction against the
        official circular before you pay it.
      </p>
      <article className="mt-6 space-y-3 text-[17px] leading-7">
        <p>
          A salary slip is the monthly record of pay. People use it for a home loan, a visa, and the income-tax
          return. It should match the amount that left the company's bank account.
        </p>
        <h2 className="pt-4 text-2xl font-semibold">Minimum that belongs on the page</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Employer name and address, and a logo if you have one.</li>
          <li>Month and year.</li>
          <li>Employee name, ID, designation, department.</li>
          <li>PAN, UAN, and the bank account masked to the last four digits.</li>
          <li>Working days, days paid, loss of pay.</li>
          <li>Each earning and each deduction, then gross, total deductions and net pay.</li>
          <li>Net pay in words, using lakh and crore, so the figure can be read back.</li>
          <li>A signatory. Say that the slip was generated from the payroll record.</li>
        </ul>
        <ComponentGuide />
        <h2 className="pt-4 text-2xl font-semibold">Private sector and government</h2>
        <p>
          Most small companies can start from the{" "}
          <Link className="text-navy underline" href="/salary-slip-format">
            private-sector format
          </Link>
          . Government pay needs the pay-commission lines and the current dearness allowance percentage, which changes
          by notification. Do not hard-code a DA rate from memory.
        </p>
        <p>
          The{" "}
          <Link className="text-navy underline" href="/salary-slip-format-in-excel">
            Excel workbook
          </Link>{" "}
          shows the formulas. The{" "}
          <Link className="text-navy underline" href="/">
            maker
          </Link>{" "}
          drafts PF, ESI and professional tax and lets you override each one. Neither one files a return.
        </p>
        <p>
          GST is a different tax, on invoices rather than on salary. The{" "}
          <Link className="text-navy underline" href="/gst-calculator">
            GST calculator
          </Link>{" "}
          adds or removes it and splits CGST, SGST and IGST.
        </p>
      </article>
      <MakerCta>Make a salary slip</MakerCta>
      <FaqList items={faqs} />
    </main>
  );
}
