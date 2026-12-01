import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Privacy", href: "/privacy" },
];

export const metadata = pageMeta(
  "Privacy",
  "Salary slip and GST figures stay in your browser. PaySlip Desk does not receive them, and it does not use analytics.",
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero crumbs={crumbs} title="Privacy" lede="What you type stays in the browser. There is no account and no analytics." />
      <div className="mx-auto max-w-prose px-4 py-8">
      <article className="space-y-3 text-[17px] leading-7">
        <p>
          What you type into the salary slip or the GST calculator never leaves your browser. There is no account, no
          database, and no server that receives the company name, the PAN, the UAN, the bank account or the amounts.
        </p>
        <p>
          The PDF, Word and Excel files are built on your device when you click download. A logo you choose is read
          locally and embedded in that file. It is not uploaded.
        </p>
        <p>
          Nothing is written to local storage. Refresh the page and the form returns to the example, not to your last
          slip. Do not use a shared computer if you need the draft to stay private while it is on screen.
        </p>
        <p>
          This site does not run analytics, advertising scripts, or tracking cookies. The pages themselves are ordinary
          web pages. Your browser will still request those pages, and the host that serves them can see that request
          the way any web host can. The contents of the form are not part of that request.
        </p>
        <p>
          Questions can be sent to the address on the contact page. That address is a placeholder until a domain is
          chosen: {siteConfig.contactEmail}.
        </p>
      </article>
      </div>
    </main>
  );
}
