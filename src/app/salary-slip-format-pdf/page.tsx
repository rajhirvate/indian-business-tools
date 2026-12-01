import Link from "next/link";
import { DownloadCard } from "@/components/DownloadCard";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { PageHero } from "@/components/PageHero";
import { SlipPreview } from "@/components/SlipPreview";
import { exampleSlipView } from "@/lib/sample";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "PDF format", href: "/salary-slip-format-pdf" },
];

const faqs = [
  {
    q: "What should a salary slip PDF contain?",
    a: "Company name and address, the month, the employee, PAN, UAN, a masked bank account, days paid and loss of pay, itemised earnings and deductions, net pay, and the net in words. A signature line belongs at the foot. It should be one A4 page, with no watermark.",
  },
  {
    q: "Can I download a sample without filling a form?",
    a: "Yes. The sample PDF and the blank PDF on this page download directly. Use the maker when you want your own names and amounts.",
  },
  {
    q: "Is a generated PDF proof of employment?",
    a: "Only if the employer, or someone authorised by the employer, issued it and the figures match the payment. A file made by anyone else is not a salary certificate.",
  },
];

export const metadata = pageMeta(
  "Salary Slip Format PDF — Free A4 Download",
  "See what a clean Indian salary slip PDF includes, download a sample, or generate your own. No watermark and no signup.",
  "/salary-slip-format-pdf",
);

export default function PdfFormatPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <PageHero
        crumbs={crumbs}
        title="Salary slip format PDF"
        lede="A one-page A4 slip. The sample below is the March 2026 example. Download it, or generate your own without a watermark."
      />
      <div className="mx-auto max-w-prose px-4 py-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <DownloadCard href="/downloads/salary-slip-sample.pdf" ext="PDF" title="Sample PDF" note="Filled March 2026 example" />
        <DownloadCard href="/downloads/salary-slip-blank.pdf" ext="PDF" title="Blank PDF" note="Labels and lines, no amounts" />
      </div>
      <div className="mt-6">
        <SlipPreview slip={exampleSlipView()} />
      </div>
      <article className="mt-8 space-y-3 text-[17px] leading-7">
        <p>
          Print it or send it as a PDF. Do not rely on a browser print dialog if you can avoid it: the maker writes
          the PDF in one click, with the filename set to the employee and the month.
        </p>
        <p>
          If you need the numbers to stay live, download the{" "}
          <Link className="text-navy underline" href="/salary-slip-format-in-excel">
            Excel format
          </Link>{" "}
          instead. Excel can also export a PDF after you have checked the formulas.
        </p>
      </article>
      <MakerCta>Generate your salary slip</MakerCta>
      <FaqList items={faqs} />
      </div>
    </main>
  );
}
