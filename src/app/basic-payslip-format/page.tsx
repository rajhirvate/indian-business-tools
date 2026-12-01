import Link from "next/link";
import { DownloadCard } from "@/components/DownloadCard";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { PageHero } from "@/components/PageHero";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Basic payslip", href: "/basic-payslip-format" },
];

const faqs = [
  {
    q: "When is a basic payslip enough?",
    a: "When the team is small and the pay is simple: basic, one or two allowances, and a deduction if there is one. A shop, a workshop or a first hire often needs nothing more. If you deduct PF, ESI or professional tax, those lines still have to be right. Simple does not mean you can skip a tax you owe.",
  },
  {
    q: "Does the basic Excel file calculate PF?",
    a: "No. You type the amounts. Gross, total deductions, net pay and the amount in words are formulas. That is deliberate. A short slip should not pretend to know the employee's PF wages.",
  },
  {
    q: "What is in the sample?",
    a: "March 2026. Basic ₹18,000, HRA ₹7,200, other allowance ₹2,000, PF ₹1,800, professional tax ₹200. Net pay is ₹25,200, or Rupees Twenty Five Thousand Two Hundred Only. Change basic and the words follow.",
  },
];

export const metadata = pageMeta(
  "Basic Payslip Format — Simple Salary Slip (Excel and Word)",
  "A short salary slip for small teams: basic pay, a few allowances, PF or professional tax if they apply, and net pay in words.",
  "/basic-payslip-format",
);

export default function BasicPayslipPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <PageHero
        crumbs={crumbs}
        title="Basic payslip format"
        lede="Fewer lines, still a proper net in words. For a tiny team that does not want a full statutory worksheet."
      />
      <div className="mx-auto max-w-prose px-4 py-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <DownloadCard href="/downloads/salary-slip-format-simple.xlsx" ext="XLSX" title="Basic Excel" note="SUM, net pay and amount in words" />
        <DownloadCard href="/downloads/salary-slip-format-simple.docx" ext="DOCX" title="Basic Word" note="A short table you can edit" />
      </div>
      <article className="mt-8 space-y-3 text-[17px] leading-7">
        <p>
          Keep basic, house rent if you pay it, and one other allowance. On the deduction side, keep provident fund
          and professional tax only if they apply. Leave the other rows at zero rather than deleting the total
          formulas.
        </p>
        <p>
          The basic Excel formulas are <code>=SUM(B13:B15)</code> for gross, <code>=SUM(E13:E15)</code> for
          deductions, <code>=ROUND(B16-E16,2)</code> for net pay, and <code>=Calc!B20</code> for the words. The{" "}
          <Link className="text-navy underline" href="/salary-slip-format-in-excel">
            standard Excel file
          </Link>{" "}
          adds example formulas for HRA, PF and ESI if you outgrow this one.
        </p>
        <p>
          Someone earning ₹18,000 basic in a state with professional tax, and covered by PF, still needs those
          deductions on the slip. "Basic" describes the layout, not an exemption.
        </p>
      </article>
      <MakerCta>Make a salary slip</MakerCta>
      <FaqList items={faqs} />
      </div>
    </main>
  );
}
