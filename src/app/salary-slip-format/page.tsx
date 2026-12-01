import Link from "next/link";
import { ComponentGuide } from "@/components/ComponentGuide";
import { DownloadCard } from "@/components/DownloadCard";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { PageHero } from "@/components/PageHero";
import { PaidTierCard } from "@/components/PaidTierCard";
import { SalarySlipMaker } from "@/components/SalarySlipMaker";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Salary slip format", href: "/salary-slip-format" },
];

const faqs = [
  {
    q: "What does a salary slip format contain?",
    a: "A company header, the employee and the pay month, earnings, deductions, and net pay in figures and in words. In India the useful extras are PAN, UAN, the bank account (usually masked), days paid and loss of pay.",
  },
  {
    q: "Is this format free to use?",
    a: "Yes. Fill the slip on this page, or download the Excel, Word or PDF file. No signup.",
  },
  {
    q: "Which file should I use?",
    a: "Excel if you want totals and the amount in words to update when a number changes. Word if you want to edit the wording and the layout. PDF if you are issuing the month's slip. The maker on this page does all three.",
  },
  {
    q: "Can I put my logo on it?",
    a: "Yes, in the maker. The downloadable Excel file leaves a space for the company name rather than a placed image, because a logo in a workbook is awkward to resize. The PDF and Word downloads from the maker embed a PNG or JPEG.",
  },
];

export const metadata = pageMeta(
  "Salary Slip Format (India) — Free Sample, PDF, Excel and Word",
  "A practical Indian salary slip format: company header, PAN, UAN, earnings, deductions and net pay in words. Fill it online or download the file.",
  "/salary-slip-format",
);

export default function SalarySlipFormatPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <PageHero
        crumbs={crumbs}
        title="Salary slip format"
        lede="One month of pay, on one page: who paid it, who received it, what was added, what was deducted, and the net in words."
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <DownloadCard href="/downloads/salary-slip-format-india.xlsx" ext="XLSX" title="Excel with formulas" note="Totals and words update when you edit" />
        <DownloadCard href="/downloads/salary-slip-format.docx" ext="DOCX" title="Word" note="Edit the layout and add a logo" />
        <DownloadCard href="/downloads/salary-slip-sample.pdf" ext="PDF" title="Sample PDF" note="March 2026 example, no watermark" />
      </div>
      <div className="mt-8">
      <SalarySlipMaker />
      </div>
      <article className="mt-12 max-w-prose text-[17px] leading-7">
        <h2 className="text-2xl font-semibold">The layout</h2>
        <p className="mt-3">
          Put the company name, address and logo at the top, then the month. The employee block needs the name, the
          employee ID, designation and department. Add PAN and UAN when you have them. Mask the bank account; the last
          four digits are enough for the employee to recognise it.
        </p>
        <p className="mt-3">
          Show working days, days paid and loss of pay. Then a two-column table: earnings on one side, deductions on
          the other. Close with gross, total deductions, net pay, and the same net in words. Leave a line for the
          person who is authorised to sign.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="sheet-table w-full text-sm">
            <caption className="mb-2 text-left text-base font-semibold">A private-sector sample for March 2026</caption>
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-3">Earnings</th>
                <th className="py-2 pr-3">₹</th>
                <th className="py-2 pr-3">Deductions</th>
                <th className="py-2">₹</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-1 pr-3">Basic</td>
                <td className="py-1 pr-3 tabular-nums">40,000.00</td>
                <td className="py-1 pr-3">PF (12% of ₹25,000)</td>
                <td className="py-1 tabular-nums">3,000.00</td>
              </tr>
              <tr>
                <td className="py-1 pr-3">HRA</td>
                <td className="py-1 pr-3 tabular-nums">16,000.00</td>
                <td className="py-1 pr-3">ESI</td>
                <td className="py-1 tabular-nums">0.00</td>
              </tr>
              <tr>
                <td className="py-1 pr-3">Conveyance</td>
                <td className="py-1 pr-3 tabular-nums">1,600.00</td>
                <td className="py-1 pr-3">Professional tax</td>
                <td className="py-1 tabular-nums">200.00</td>
              </tr>
              <tr>
                <td className="py-1 pr-3">Special allowance</td>
                <td className="py-1 pr-3 tabular-nums">8,400.00</td>
                <td className="py-1 pr-3">TDS</td>
                <td className="py-1 tabular-nums">2,500.00</td>
              </tr>
              <tr className="border-t border-line font-semibold">
                <td className="py-2 pr-3">Gross</td>
                <td className="py-2 pr-3 tabular-nums">66,000.00</td>
                <td className="py-2 pr-3">Deductions</td>
                <td className="py-2 tabular-nums">5,700.00</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          Net pay is ₹60,300.00 — Rupees Sixty Thousand Three Hundred Only. ESI is zero because gross is above ₹21,000.
          That is an example, not a rule for every employee. A central government slip looks different: 7th CPC basic,
          dearness allowance, HRA by city class, transport allowance, and NPS instead of EPF. Confirm the current
          dearness allowance rate before you issue one of those.
        </p>
        <ComponentGuide />
        <h2 className="mt-10 text-2xl font-semibold">Gross, net and CTC</h2>
        <p className="mt-3">
          Gross is the sum of earnings. Net is gross minus employee deductions. Cost to company is a different number:
          it includes what the employer pays on top, such as employer PF and employer ESI. Do not label a CTC figure
          as net pay.
        </p>
        <h2 className="mt-10 text-2xl font-semibold">Before you issue it</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>The name, the month and the employee ID match the payroll register.</li>
          <li>PAN and UAN are the employee's, not a sample.</li>
          <li>The professional-tax state is the state where the employee works.</li>
          <li>The net in words matches the net in figures.</li>
          <li>The bank transfer matches the net. The account on the slip is masked.</li>
        </ul>
        <p className="mt-4">
          The same files, with more detail on the formulas, are on the{" "}
          <Link className="text-accent underline decoration-accent/30 underline-offset-4" href="/salary-slip-format-in-excel">
            Excel format
          </Link>{" "}
          page and the{" "}
          <Link className="text-accent underline decoration-accent/30 underline-offset-4" href="/basic-payslip-format">
            basic payslip
          </Link>{" "}
          page. For a tax invoice, use the{" "}
          <Link className="text-accent underline decoration-accent/30 underline-offset-4" href="/gst-calculator">
            GST calculator
          </Link>
          .
        </p>
        <MakerCta>Make a salary slip</MakerCta>
        <FaqList items={faqs} />
        <PaidTierCard />
      </article>
      </div>
    </main>
  );
}
