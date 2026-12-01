import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "How to make a salary slip", href: "/how-to-make-a-salary-slip" },
];

const steps = [
  {
    name: "Open the maker or the Excel file",
    text: "Use the salary slip maker in the browser, or download the Excel workbook. Both show a March 2026 example you should replace.",
  },
  {
    name: "Enter the company",
    text: "Type the company name and address. Add a PNG or JPEG logo in the maker if you want it on the PDF.",
  },
  {
    name: "Enter the employee and the month",
    text: "Name, employee ID, designation, department, PAN, UAN, bank account, and the pay month. The bank account is masked on the slip.",
  },
  {
    name: "Enter earnings and deductions",
    text: "Basic, HRA, conveyance and special allowance are the usual earnings. PF, ESI, professional tax and TDS are the usual deductions. Use the drafts only as a check, then match them to the payroll.",
  },
  {
    name: "Read the net pay in words",
    text: "Gross, total deductions and net pay update as you type. The words use lakh and crore. If the sentence does not match the figure, do not issue the slip.",
  },
  {
    name: "Confirm and download",
    text: "Tick the confirmation if you are the employer or an authorised payroll person. Download PDF, Word or Excel. The PDF has no watermark.",
  },
];

const faqs = [
  {
    q: "Can an employee make their own salary slip?",
    a: "No. The slip should come from the employer, or from someone the employer has authorised, and it should match a real payment. Use this site only for that.",
  },
  {
    q: "How long does it take?",
    a: "A single slip, once you have the payroll figures, is a few minutes. The slow part is checking PF, ESI, professional tax and TDS, not the download.",
  },
];

export const metadata = pageMeta(
  "How to Make a Salary Slip in India",
  "Make a salary slip from payroll records: company, employee, earnings, deductions, net pay in words, then PDF or Excel.",
  "/how-to-make-a-salary-slip",
);

export default function HowToPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "How to make a salary slip in India",
          description: "Create a salary slip from payroll records and download it as PDF, Word or Excel.",
          totalTime: "PT10M",
          tool: [{ "@type": "HowToTool", name: "PaySlip Desk salary slip maker" }],
          step: steps.map((step, index) => ({
            "@type": "HowToStep",
            position: index + 1,
            name: step.name,
            text: step.text,
            url: `${siteConfig.url}/how-to-make-a-salary-slip#step-${index + 1}`,
          })),
        }}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">How to make a salary slip</h1>
      <p className="mt-3 text-lg leading-7 text-muted">
        Start from the payroll register, not from a guess. Six steps.
      </p>
      <ol className="mt-6 space-y-5">
        {steps.map((step, index) => (
          <li key={step.name} id={`step-${index + 1}`} className="text-[17px] leading-7">
            <h2 className="text-xl font-semibold">
              {index + 1}. {step.name}
            </h2>
            <p className="mt-1">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[17px] leading-7">
        The formulas, if you would rather work in a sheet, are written out on the{" "}
        <Link className="text-navy underline" href="/salary-slip-format-in-excel">
          Excel format
        </Link>{" "}
        page. What each component means is on the{" "}
        <Link className="text-navy underline" href="/salary-slip-format-in-india">
          India format
        </Link>{" "}
        page.
      </p>
      <MakerCta>Open the salary slip maker</MakerCta>
      <FaqList items={faqs} />
    </main>
  );
}
