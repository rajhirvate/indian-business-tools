import { FaqList } from "@/components/FaqList";
import { JsonLd, faqLd } from "@/components/JsonLd";
import { PaidTierCard } from "@/components/PaidTierCard";
import { SalarySlipMaker } from "@/components/SalarySlipMaker";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

const title = "Free Salary Slip Maker for India — PDF, Excel and Word";
const description =
  "Make a salary slip in the browser. Add your logo, PF, ESI and professional tax, and download PDF, Word or Excel. No signup and no watermark.";

export const metadata = pageMeta(title, description, "/");

const faqs = [
  {
    q: "Is the salary slip maker free?",
    a: "Yes. There is no account, no payment and no watermark. PDF, Word and Excel are created on your device.",
  },
  {
    q: "Do you store what I type?",
    a: "No. The slip is calculated in your browser. Refresh the page and it is gone, apart from the example that loads when you arrive. There is no account and no analytics.",
  },
  {
    q: "Is the PDF an official salary slip?",
    a: "It becomes your company's salary slip only if you are the employer or an authorised payroll person and the figures match what you actually paid. A download by itself is not a government certificate.",
  },
  {
    q: "Can I add a company logo?",
    a: "Yes. Choose a PNG or JPEG under 1 MB. It is embedded in the preview, the PDF and the Word file. It is not uploaded to a server.",
  },
  {
    q: "Does it calculate PF, ESI and professional tax?",
    a: "It can draft them. PF is 12% of basic, with a wage cap you can set at ₹25,000 (from 17 September 2026) or ₹15,000 (the earlier ceiling). ESI is 0.75% of gross when gross is ₹21,000 or less. Professional tax has state presets, including Maharashtra's February amount. Every figure stays editable. Check it against your challan before you issue the slip.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${siteConfig.name} salary slip maker`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          url: siteConfig.url,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description,
          inLanguage: "en-IN",
          browserRequirements: "Requires a modern web browser. Files are generated on the device.",
        }}
      />
      <JsonLd data={faqLd(faqs)} />
      <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Free salary slip maker</h1>
      <p className="mt-3 max-w-2xl text-lg leading-7 text-muted">
        An Indian salary slip, with your logo and net pay in words. Download PDF, Word or Excel. No signup, no
        watermark, and the numbers stay in this browser.
      </p>
      <SalarySlipMaker />
      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[17px] leading-7">
          <li>Replace the example with your company, the employee and this month's pay.</li>
          <li>Read the gross, the deductions and the net pay in words. Edit anything that does not match your books.</li>
          <li>Tick the confirmation and download. Issue the slip only if you are allowed to.</li>
        </ol>
      </section>
      <PaidTierCard />
      <section className="mt-10 max-w-3xl">
        <h2 className="text-2xl font-semibold">Formats</h2>
        <ul className="mt-3 space-y-2 text-[17px]">
          <li>
            <Link className="text-navy underline" href="/salary-slip-format">
              Salary slip format
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/salary-slip-format-in-excel">
              Salary slip format in Excel, with formulas
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/salary-slip-format-word">
              Word format
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/salary-slip-format-pdf">
              PDF format
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/basic-payslip-format">
              Basic payslip
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/salary-slip-format-in-india">
              What an Indian salary slip should show
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/how-to-make-a-salary-slip">
              How to make a salary slip
            </Link>
          </li>
          <li>
            <Link className="text-navy underline" href="/gst-calculator">
              GST calculator
            </Link>
          </li>
        </ul>
      </section>
      <div className="max-w-3xl">
        <FaqList items={faqs} />
      </div>
    </main>
  );
}
