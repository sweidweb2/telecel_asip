import type { BlogLabels } from "@/components/marketing/blog-labels";
import { BlogSection } from "@/components/marketing/blog-section";
import { OutlineCtaLink, Section } from "@/components/marketing/page-elements";
import type { Locale } from "@/constants/locales";
import type { ArticleListItem } from "@/types/article";
import type { ReactNode } from "react";

type InsightsPageContentProps = {
  locale: Locale;
  labels: BlogLabels;
  articles: ArticleListItem[];
  featured?: ArticleListItem;
  /** Always-current programme update (AI Next Cohort status), shown first. */
  status?: ReactNode;
};

/** Phase 1: Insights lists articles only. Newsletter signup ships later. */
export function InsightsPageContent({
  locale,
  labels,
  articles,
  featured,
  status,
}: InsightsPageContentProps) {
  return (
    <main>
      <Section>
        <div className="mb-10 max-w-3xl sm:mb-12">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {labels.pageTitle}
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            {labels.pageDescription}
          </p>
          {articles.length > 0 || featured ? (
            <OutlineCtaLink href="#articles" className="mt-6">
              {labels.exploreLabel}
            </OutlineCtaLink>
          ) : null}
        </div>
        {status ? <div className="pb-12 sm:pb-14">{status}</div> : null}
        <div id="articles" className="scroll-mt-24" />
        <BlogSection
          locale={locale}
          labels={labels}
          articles={articles}
          featured={featured}
        />
      </Section>
    </main>
  );
}
