import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Word format", href: "/salary-slip-format-word" },
];

const faqs = [
  {
    q: "When should I use Word instead of Excel?",
    a: "Use Word when you want to edit the sentences, add a logo, or hand the layout to someone who will not be changing formulas. Use Excel when the numbers must recalculate, including the amount in words.",
  },
  {
    q: "Does the Word file calculate totals?",
    a: "No. The .docx is a filled or blank table you can edit. Totals are already written in the sample. The Excel file is the one with SUM, net pay and a live amount in words.",
  },
  {
    q: "How do I save the Word slip as a PDF?",
    a: "In Word, choose Save as or Export, and pick PDF. Or use the maker on the home page, which writes the PDF directly.",
  },
  {
    q: "Is there a watermark?",
    a: "No. The file is yours to edit. Still issue it only for a real employee.",
  },
];

export const metadata = pageMeta(
  "Salary Slip Format in Word (Free .docx Download)",
  "Free A4 salary slip in Word for India. Edit the table, add your logo, and save as PDF. No signup.",
  "/salary-slip-format-word",
);

export default function WordFormatPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Salary slip format in Word</h1>
      <p className="mt-3 text-lg leading-7 text-muted">
        An A4 .docx with the company block, the employee, earnings, deductions, net pay and a signatory line. Open it
        in Word or LibreOffice Writer and replace the sample.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className="inline-flex h-12 items-center rounded-lg bg-navy px-4 font-semibold text-white" href="/downloads/salary-slip-format.docx" download>
          Download the filled Word slip
        </a>
        <a className="inline-flex h-12 items-center rounded-lg border border-navy px-4 font-semibold text-navy" href="/downloads/salary-slip-format-simple.docx" download>
          Download a blank Word slip
        </a>
      </div>
      <article className="mt-8 space-y-3 text-[17px] leading-7">
        <p>
          The filled file uses the March 2026 example: Ananya Sharma, gross ₹66,000, net ₹60,300, written out as
          Rupees Sixty Thousand Three Hundred Only. Those words are text. If you change a number in Word, change the
          sentence too, or switch to the{" "}
          <Link className="text-navy underline" href="/salary-slip-format-in-excel">
            Excel file
          </Link>
          , where the words are a formula.
        </p>
        <p>
          Word is the better file when the slip needs a paragraph, a stamp, or a logo placed by hand. Insert the logo
          above the company name. Keep the table widths so it still fits A4.
        </p>
        <p>
          To get a PDF, use Word's export, or{" "}
          <Link className="text-navy underline" href="/">
            make a salary slip
          </Link>{" "}
          and download the PDF from the browser. For GST on an invoice, use the{" "}
          <Link className="text-navy underline" href="/gst-calculator">
            GST calculator
          </Link>
          .
        </p>
      </article>
      <MakerCta>Make a salary slip</MakerCta>
      <FaqList items={faqs} />
    </main>
  );
}
