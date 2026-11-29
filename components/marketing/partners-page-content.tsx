import "./partners-motion.css";

import { HashAnchorScroll } from "@/components/marketing/hash-anchor-scroll";
import { partnerLabelsFor } from "@/components/marketing/partner-labels";
import { PartnersHeroSection } from "@/components/marketing/partners-hero-section";
import { PartnersByContribution } from "@/components/marketing/partners-by-contribution";
import {
  PartnersInvestorSection,
  type InvestorPortfolioSummary,
} from "@/components/marketing/partners-investor-section";
import { PartnersPropositionSection } from "@/components/marketing/partners-proposition-section";
import { PartnersTypesSection } from "@/components/marketing/partners-types-section";
import type { Locale } from "@/constants/locales";
import { partnersCopyFor } from "@/constants/partners-copy";
import type { IntakeCta } from "@/lib/marketing/intake-cta";
import type { PartnerPublicItem } from "@/types/partner";
import { ecosystemPartnersSentence } from "@/lib/partners/curate-public";
import { cn } from "@/lib/utils";

type PartnersPageContentProps = {
  locale: Locale;
  active: PartnerPublicItem[];
  historical: PartnerPublicItem[];
  intake: IntakeCta;
  /** Live published portfolio for the investor section; null hides its data blocks. */
  portfolio: InvestorPortfolioSummary | null;
};

/**
 * Partners marketing page — hero, type routes, proposition, partners grouped by
 * what they bring to founders (logos as supporting proof).
 */
export function PartnersPageContent({
  locale,
  active,
  historical,
  intake,
  portfolio,
}: PartnersPageContentProps) {
  const copy = partnersCopyFor(locale);
  const labels = partnerLabelsFor(locale);
  // Name only partners that are actually listed (Text Pack §10 partner proof).
  const ecosystemLine = ecosystemPartnersSentence(locale, [
    ...active,
    ...historical,
  ]);

  return (
    <main>
      {/* Deep links such as /partners#investors-markets from the homepage. */}
      <HashAnchorScroll />
      <PartnersHeroSection locale={locale} copy={copy.hero} />
      <PartnersTypesSection copy={copy.types} />
      <PartnersPropositionSection locale={locale} copy={copy.proposition} />
      <PartnersInvestorSection
        locale={locale}
        copy={copy.investors}
        intake={intake}
        portfolio={portfolio}
      />

      <section
        id="network"
        aria-labelledby="partners-network-heading"
        className={cn(
          "border-b border-border bg-background",
          "px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20",
        )}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="partners-network-heading"
              className="font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
            >
              {copy.logos.title}
            </h2>
            {ecosystemLine ? (
              <p className="mt-3 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {ecosystemLine}
              </p>
            ) : null}
          </div>
          <PartnersByContribution
            className="mt-8 sm:mt-10"
            partners={active}
            typeRows={copy.types.rows}
            bringsLabel={copy.logos.bringsLabel}
          />
        </div>
      </section>

      {historical.length > 0 ? (
        <section
          id="previous-chapters"
          aria-labelledby="partners-historical-heading"
          className={cn(
            "border-b border-border bg-[color-mix(in_oklab,var(--brand-subtle)_40%,var(--background))]",
            "px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-8",
          )}
        >
          <div className="mx-auto w-full max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2
                id="partners-historical-heading"
                className="font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
              >
                {labels.historicalTitle}
              </h2>
              <p className="mt-3 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {labels.historicalDescription}
              </p>
            </div>
            <PartnersByContribution
              className="mt-8 sm:mt-10"
              partners={historical}
              typeRows={copy.types.rows}
              bringsLabel={copy.logos.bringsLabel}
            />
          </div>
        </section>
      ) : null}
    </main>
  );
}
