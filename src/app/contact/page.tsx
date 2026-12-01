import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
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
    <main className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Contact</h1>
      <article className="mt-4 space-y-3 text-[17px] leading-7">
        <p>
          Email{" "}
          <a className="text-navy underline" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>
          .
        </p>
        <p>
          That address is a placeholder. It is labelled as such until a real domain is chosen. Do not send payroll
          data, PAN numbers or bank accounts to it. The tools do not need them on a server.
        </p>
      </article>
    </main>
  );
}
