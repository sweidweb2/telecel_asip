import Link from "next/link";
import type { ReactNode } from "react";

import { HomeInsightsCarousel } from "@/components/marketing/home-insights-carousel";
import { SectionEyebrow } from "@/components/marketing/page-elements";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { ArticleListItem } from "@/types/article";
import type { HomeV2Copy } from "@/constants/home-v2-copy";

type HomeLatestInsightsSectionProps = {
  locale: Locale;
  copy: HomeV2Copy["latest"];
  articles: ArticleListItem[];
  /** Always-current item shown first (AI Next Cohort status). */
  status?: ReactNode;
  className?: string;
};

/**
 * Home Module 10 — current activity: cohort status first, then the latest
 * insights (RSC chrome + client carousel island).
 */
export function HomeLatestInsightsSection({
  locale,
  copy,
  articles,
  status,
  className,
}: HomeLatestInsightsSectionProps) {
  const insightsHref = publicPath(locale, copy.cta.slug);

  return (
    <section
      className={cn(
        "border-t border-border bg-background px-4 pt-8 pb-14 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8 lg:pt-12 lg:pb-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <SectionEyebrow>{copy.eyebrow}</SectionEyebrow>
            <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl lg:text-4xl">
              {copy.title}
            </h2>
            {copy.description ? (
              <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {copy.description}
              </p>
            ) : null}
          </div>

          <Link
            href={insightsHref}
            className={cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "min-h-11 shrink-0 rounded-full px-4 text-sm sm:px-6 sm:text-base",
            )}
          >
            {copy.cta.label}
          </Link>
        </div>

        {status ? <div className="mt-8 sm:mt-10">{status}</div> : null}

        {articles.length > 0 ? (
          <HomeInsightsCarousel locale={locale} articles={articles} />
        ) : copy.empty ? (
          <p className="mt-6 text-base text-muted-foreground sm:mt-8">
            {copy.empty}
          </p>
        ) : null}
      </div>
    </section>
  );
}
