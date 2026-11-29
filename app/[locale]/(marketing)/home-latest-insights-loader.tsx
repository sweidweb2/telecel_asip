import { CohortStatusUpdate } from "@/components/marketing/cohort-status-update";
import { HomeLatestInsightsSection } from "@/components/marketing/home-latest-insights-section";
import { homeV2CopyFor } from "@/constants/home-v2-copy";
import type { Locale } from "@/constants/locales";
import { getLatestInsights } from "@/data/insights";
import type { IntakeCta } from "@/lib/marketing/intake-cta";

type HomeLatestInsightsLoaderProps = {
  locale: Locale;
  intake: IntakeCta;
};

/**
 * Below-fold home insights — own async boundary so the hero shell is not
 * blocked on the blogs list read. Lives next to the marketing home route
 * because it calls `data/`.
 */
export async function HomeLatestInsightsLoader({
  locale,
  intake,
}: HomeLatestInsightsLoaderProps) {
  const articles = await getLatestInsights(locale, 8);
  const copy = homeV2CopyFor(locale);
  // The cohort status is always current, so the module never renders empty.
  return (
    <HomeLatestInsightsSection
      locale={locale}
      copy={copy.latest}
      articles={articles}
      status={<CohortStatusUpdate locale={locale} intake={intake} />}
    />
  );
}
