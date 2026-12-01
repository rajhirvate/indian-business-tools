import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { MakerCta } from "@/components/MakerCta";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
];

export const metadata = pageMeta(
  "About",
  `${siteConfig.name} is a free, in-browser salary slip maker and GST calculator for small Indian businesses.`,
  "/about",
);

export default function AboutPage() {
  return (
    <main>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero crumbs={crumbs} title={`About ${siteConfig.name}`} lede="A free desk for one salary slip, or one GST total, without a payroll product." />
      <div className="mx-auto max-w-prose px-4 py-8">
      <article className="space-y-3 text-[17px] leading-7">
        <p>
          {siteConfig.name} is a small set of free tools for Indian businesses that need a salary slip or a GST total
          without opening a payroll product. There is no account. The arithmetic runs in your browser.
        </p>
        <p>
          It is meant for an employer, or for the person who actually runs that employer's payroll. It is not a way
          for someone to invent a slip. The figures have to match a real payment.
        </p>
        <p>
          Statutory drafts — PF, ESI, professional tax — are estimates with the date they were reviewed. They are not
          a filing, and they are not a substitute for the EPFO, ESIC, state commercial-tax or income-tax portals.
        </p>
        <p>The name and the web address live in one config file, so they can be changed when a domain is chosen.</p>
      </article>
      <MakerCta>Make a salary slip</MakerCta>
      </div>
    </main>
  );
}
