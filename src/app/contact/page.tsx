import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Contact", href: "/contact" },
];

export const metadata = pageMeta(
  "Contact",
  "Contact PaySlip Desk. The email address is a placeholder until a domain is chosen.",
  "/contact",
);

export default function ContactPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero crumbs={crumbs} title="Contact" lede="The address below is a placeholder until a domain is chosen. Do not send payroll data." />
      <div className="mx-auto max-w-prose px-4 py-8">
      <article className="space-y-3 text-[17px] leading-7">
        <p>
          Email{" "}
          <a className="text-accent underline decoration-accent/30 underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>
          .
        </p>
        <p>
          That address is a placeholder. It is labelled as such until a real domain is chosen. Do not send payroll
          data, PAN numbers or bank accounts to it. The tools do not need them on a server.
        </p>
      </article>
      </div>
    </main>
  );
}
