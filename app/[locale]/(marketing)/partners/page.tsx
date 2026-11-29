import type { Metadata } from "next";

import { PartnersPageContent } from "@/components/marketing/partners-page-content";
import { getPublicPartners } from "@/data/partners";
import { getOpenApplications } from "@/data/settings";
import {
  getActiveStartupFilterOptions,
  getActiveStartupsPage,
} from "@/data/startups";
import { localeFromParams } from "@/lib/i18n/locale-params";
import { roleIntakeCtaFor } from "@/lib/marketing/role-primary-cta";
import { buildMarketingMetadata } from "@/lib/seo/marketing-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return buildMarketingMetadata(
    locale === "fr"
      ? {
          locale,
          path: "/partners",
          title: "Investisseurs et partenaires ASIP | Portefeuille et collaboration",
          description:
            "Explorez le portefeuille ASIP, les partenaires de l’écosystème, l’activité en cours et les voies de collaboration en investissement, technologie et commerce.",
        }
      : {
          locale,
          path: "/partners",
          title: "ASIP Investors & Partners | Portfolio & Collaboration",
          description:
            "Explore ASIP's founder portfolio, ecosystem partners, current activity and routes for investment, technology and commercial collaboration.",
        },
  );
}

export default async function Page({ params }: PageProps) {
  const locale = await localeFromParams(params);
  const [{ active, historical }, openApplications, filterOptions, firstPage] =
    await Promise.all([
      getPublicPartners(),
      getOpenApplications(),
      // Investor section data is additive: a failed read hides it, not the page.
      getActiveStartupFilterOptions().catch(() => null),
      getActiveStartupsPage(1).catch(() => null),
    ]);
  const intake = roleIntakeCtaFor({ locale, openApplications });
  const portfolio =
    firstPage && filterOptions
      ? {
          // Featured first, same order as the homepage founder stories.
          featured: [...firstPage.items].sort(
            (a, b) => Number(b.featured) - Number(a.featured),
          ),
          companies: firstPage.total,
          countries: filterOptions.countries,
          sectors: filterOptions.sectors,
        }
      : null;

  return (
    <PartnersPageContent
      locale={locale}
      active={active}
      historical={historical}
      intake={intake}
      portfolio={portfolio}
    />
  );
}
