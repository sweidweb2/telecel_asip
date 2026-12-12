import Link from "next/link";

import {
  CoralCtaLink,
  coralCtaOnDarkClassName,
  MarketingCtaRow,
  OutlineCtaLink,
} from "@/components/marketing/page-elements";
import { EnquiryContactList } from "@/components/marketing/enquiry-contact-list";
import { INVESTOR_ENQUIRY_CONTACTS } from "@/constants/enquiry-routes";
import { StartupCard } from "@/components/marketing/startup-card";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import { intakeHrefFor, type IntakeCta } from "@/lib/marketing/intake-cta";
import { countryDisplayName } from "@/lib/startup-display";
import { cn } from "@/lib/utils";
import type { PartnersPageCopy } from "@/types/marketing-page";
import type { StartupPublicListItem } from "@/types/startup";

export type InvestorPortfolioSummary = {
  /** Published portfolio companies, featured first. */
  featured: StartupPublicListItem[];
  companies: number;
  /** ISO country codes with published portfolio companies. */
  countries: string[];
  sectors: string[];
};

const MAX_FEATURED = 4;
const MAX_SECTORS = 10;

/** Combined CMS tags ("IT / HealthTech") are not useful as filter chips. */
export function investorSectorChips(sectors: string[]): string[] {
  return sectors
    .filter((sector) => sector.trim() && !sector.includes("/"))
    .slice(0, MAX_SECTORS);
}

function foundersFilterHref(
  locale: Locale,
  key: "country" | "sector",
  value: string,
) {
  return `${publicPath(locale, "founders")}?${new URLSearchParams({ [key]: value })}`;
}

const chipClass =
  "inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 outline-none sm:min-h-9";

/**
 * Investor experience on Partners (#investors), answering the four Text Pack
 * investor questions: portfolio quality, sectors and markets, current
 * activity and how to engage. Live portfolio data only; each block hides
 * itself when its data is unavailable.
 */
export function PartnersInvestorSection({
  locale,
  copy,
  intake,
  portfolio,
}: {
  locale: Locale;
  copy: PartnersPageCopy["investors"];
  intake: IntakeCta;
  portfolio: InvestorPortfolioSummary | null;
}) {
  const featured = (portfolio?.featured ?? []).slice(0, MAX_FEATURED);
  const sectors = investorSectorChips(portfolio?.sectors ?? []);
  const countries = portfolio?.countries ?? [];
  const stats = copy.markets.stats;

  return (
    <section
      id="investors"
      data-audience-target="investor"
      aria-labelledby="partners-investors-heading"
      className="scroll-mt-20 border-b border-border bg-background px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-3xl">
          <p className="font-heading text-xs font-semibold tracking-[0.18em] text-primary uppercase sm:text-sm">
            {copy.eyebrow}
          </p>
          <h2
            id="partners-investors-heading"
            className="mt-3 font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
          >
            {copy.title}
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {copy.description}
          </p>
        </div>

        {featured.length > 0 ? (
          <div id="investors-quality" className="mt-10 scroll-mt-24 sm:mt-12">
            <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
              {copy.quality.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
              {copy.quality.description}
            </p>
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((startup) => (
                <li key={startup.id} className="min-w-0">
                  <StartupCard startup={startup} locale={locale} />
                </li>
              ))}
            </ul>
            <MarketingCtaRow className="mt-6">
              <OutlineCtaLink href={publicPath(locale, "founders")}>
                {copy.quality.cta}
              </OutlineCtaLink>
            </MarketingCtaRow>
          </div>
        ) : null}

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
          {stats.length > 0 || countries.length > 0 ? (
            <div id="investors-markets" className="min-w-0 scroll-mt-24">
              <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                {copy.markets.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                {copy.markets.description}
              </p>
              {stats.length > 0 ? (
                <dl className="mt-6 grid grid-cols-3 gap-4">
                  {stats.map((stat) => (
                    <div key={stat.id} className="flex flex-col-reverse gap-1">
                      <dt className="text-sm text-muted-foreground">{stat.label}</dt>
                      {/* Plain server-rendered figure: never animates from 0. */}
                      <dd className="font-heading text-4xl font-semibold tracking-[-0.03em] text-foreground">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {countries.length > 0 ? (
                <ul aria-label={copy.markets.marketsLabel} className="mt-6 flex flex-wrap gap-2">
                  {countries.map((code) => (
                    <li key={code}>
                      <Link
                        href={foundersFilterHref(locale, "country", code)}
                        className={chipClass}
                      >
                        {countryDisplayName(code, locale) ?? code}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {sectors.length > 0 ? (
                <ul aria-label={copy.markets.sectorsLabel} className="mt-3 flex flex-wrap gap-2">
                  {sectors.map((sector) => (
                    <li key={sector}>
                      <Link
                        href={foundersFilterHref(locale, "sector", sector)}
                        className={cn(chipClass, "bg-brand-subtle")}
                      >
                        {sector}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <div className="min-w-0 space-y-10">
            <div id="investors-activity" className="scroll-mt-24">
              <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                {copy.activity.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                {copy.activity.description}
              </p>
              <MarketingCtaRow className="mt-5 gap-3 sm:flex-wrap">
                <OutlineCtaLink href={publicPath(locale, "programme")}>
                  {copy.activity.aiCta}
                </OutlineCtaLink>
                <OutlineCtaLink href={publicPath(locale, "insights")}>
                  {copy.activity.insightsCta}
                </OutlineCtaLink>
              </MarketingCtaRow>
            </div>

            <div
              id="investors-engage"
              className="scroll-mt-24 rounded-2xl bg-asip-ink p-6 text-white sm:p-8"
            >
              <h3 className="font-heading text-xl font-semibold sm:text-2xl">
                {copy.engage.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/75 sm:text-base">
                {copy.engage.description}
              </p>
              <MarketingCtaRow className="mt-6">
                <CoralCtaLink
                  href={intakeHrefFor(intake, "investor")}
                  audienceChoice="investor"
                  className={cn("min-h-12", coralCtaOnDarkClassName)}
                >
                  {copy.engage.cta}
                </CoralCtaLink>
              </MarketingCtaRow>
              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="text-xs font-medium tracking-wide text-white/60 uppercase">
                  {copy.engage.contactLabel}
                </p>
                <EnquiryContactList
                  contacts={INVESTOR_ENQUIRY_CONTACTS}
                  className="mt-2 text-sm leading-6 text-white/85"
                  linkClassName="text-white"
                />
              </div>
              <p className="mt-5 text-xs leading-5 text-white/60">
                {copy.guardrail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
