import type { Metadata } from "next";

import { blogLabelsFor } from "@/components/marketing/blog-labels";
import { CohortStatusUpdate } from "@/components/marketing/cohort-status-update";
import { InsightsPageContent } from "@/components/marketing/insights-page-content";
import { getInsightsIndex } from "@/data/insights";
import { getOpenApplications } from "@/data/settings";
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
          path: "/insights",
          title:
            "Perspectives ASIP | Histoires de fondateurs et actualités du programme",
          description:
            "Lisez des histoires de fondateurs et du portefeuille, des étapes vérifiées et les actualités récentes du programme ASIP.",
        }
      : {
          locale,
          path: "/insights",
          title: "ASIP Insights | Founder Stories & Programme Updates",
          description:
            "Read founder and portfolio stories, verified milestones and current ASIP programme updates.",
        },
  );
}

export default async function InsightsPage({ params }: PageProps) {
  const locale = await localeFromParams(params);
  const [{ articles, featured }, openApplications] = await Promise.all([
    getInsightsIndex(locale),
    getOpenApplications(),
  ]);
  const intake = roleIntakeCtaFor({ locale, openApplications });

  return (
    <InsightsPageContent
      locale={locale}
      labels={blogLabelsFor(locale)}
      articles={articles}
      featured={featured}
      status={<CohortStatusUpdate locale={locale} intake={intake} />}
    />
  );
}
