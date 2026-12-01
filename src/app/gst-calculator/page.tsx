import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { GstCalculator } from "@/components/GstCalculator";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "GST calculator", href: "/gst-calculator" },
];

const faqs = [
  {
    q: "How do I add GST?",
    a: "Enter the taxable value and the rate. Tax is value × rate ÷ 100. The invoice total is value plus tax. On an intra-state supply the tax is split into CGST and SGST. On an inter-state supply the whole tax is IGST.",
  },
  {
    q: "How do I remove GST from a price that already includes it?",
    a: "Choose “amount already includes GST”. Taxable value is the inclusive amount divided by (1 + rate ÷ 100). The tax is the inclusive amount minus that taxable value. At 18%, ₹1,180 includes ₹1,000 plus ₹180.",
  },
  {
    q: "Which rate should I pick?",
    a: "Most goods and services are at 5% or 18% after the changes from 22 September 2025. Nil, 0.25%, 1.5% and 3% are special rates (rough diamonds, worked diamonds, gold and jewellery, and similar notified goods). 12% and 28% remain in the list for older invoices and a few notified items. 40% is the de-merit rate. If your HSN is somewhere else, use a custom rate. The rate on the tax invoice is the one that counts.",
  },
  {
    q: "Does this file my GST return?",
    a: "No. It only does the arithmetic. It does not look up HSN codes and it does not talk to the GST portal.",
  },
];

export const metadata = pageMeta(
  "GST Calculator — Add or Remove GST, CGST, SGST and IGST",
  "Free GST calculator for Indian invoices. Add or remove GST, split CGST and SGST or charge IGST, and copy the total in words.",
  "/gst-calculator",
);

export default function GstPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${siteConfig.name} GST calculator`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          url: `${siteConfig.url}/gst-calculator`,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description: "Add or remove GST and split CGST, SGST or IGST. Runs in the browser.",
          inLanguage: "en-IN",
        }}
      />
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-6">
      <Breadcrumbs items={crumbs} />
      <div className="mt-4">
      <GstCalculator
        intro={
          <header>
            <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-[2.75rem] sm:leading-tight">
              GST calculator
            </h1>
            <p className="mt-3 max-w-xl text-lg leading-7 text-muted">
              Add GST to a taxable value, or pull it back out of a price that already includes tax. Intra-state
              supplies split into CGST and SGST. Inter-state supplies are IGST.
            </p>
          </header>
        }
      />
      </div>
      <article className="mt-12 max-w-prose space-y-3 text-[17px] leading-7">
        <h2 className="text-2xl font-semibold">How the tax is worked out</h2>
        <p>
          GST is a percentage of the taxable value. If you are charging it, multiply. ₹10,000 at 18% is ₹1,800 of tax
          and an invoice of ₹11,800. Half of ₹1,800 is CGST and half is SGST when the buyer is in the same state. If
          the buyer is in another state, the ₹1,800 is IGST and the other two are zero.
        </p>
        <p>
          If the ₹11,800 is the only number you have, divide by 1.18 to get back to ₹10,000. The difference is the
          tax. Each line is rounded to the paisa, then the lines are added. An odd paisa in an intra-state split stays
          on CGST so the two halves still add up to the tax.
        </p>
        <p>
          Rates moved on 22 September 2025. The old four-slab habit (5, 12, 18, 28) is not how most new supplies are
          billed. Check the notification for the goods or the service, then pick the rate. This page was reviewed in
          December 2026.
        </p>
        <p>
          Salary is not a GST invoice. For a payslip, go back to the{" "}
          <Link className="text-accent underline decoration-accent/30 underline-offset-4" href="/">
            salary slip maker
          </Link>
          .
        </p>
      </article>
      <div className="max-w-prose">
        <FaqList items={faqs} />
      </div>
      </div>
    </main>
  );
}
