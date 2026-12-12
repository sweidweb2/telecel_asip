import type { ReactNode } from "react";

import "./marketing.css";

import { AmbientMusicControlLazy } from "@/components/layout/ambient-music-control-lazy";
import { AudienceProvider } from "@/components/marketing/audience/audience-provider";
import { AudienceSwitch } from "@/components/marketing/audience/audience-switch";
import { footerLabelsFor } from "@/components/layout/site-footer-labels";
import { SiteFooter } from "@/components/layout/site-footer";
import { navLabelsFor } from "@/components/layout/site-nav-labels";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { intakeHrefFor } from "@/lib/marketing/intake-cta";
import { partnersCopyFor } from "@/constants/partners-copy";
import { getCurrentUserProfile } from "@/data/users";
import { getOpenApplications } from "@/data/settings";
import { localeFromParams } from "@/lib/i18n/locale-params";
import {
  portalCtaFor,
  rolePrimaryCtaFor,
} from "@/lib/marketing/role-primary-cta";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function MarketingLayout({
  children,
  params,
}: LayoutProps) {
  const [locale, openApplications, profile] = await Promise.all([
    localeFromParams(params),
    getOpenApplications(),
    getCurrentUserProfile(),
  ]);
  const footerLabels = footerLabelsFor(locale, openApplications);
  const navLabels = navLabelsFor(locale, openApplications);
  const primaryCta = rolePrimaryCtaFor({
    locale,
    openApplications,
    profile,
  });
  // Only staff hold sessions; a stale legacy viewer cookie shows guest chrome.
  const portalCta = portalCtaFor(profile, locale);
  const staffProfile = portalCta ? profile : null;
  navLabels.apply = primaryCta;
  // Investors get the Partners route label instead of founder registration.
  if (!portalCta) {
    // "Discuss collaboration" opens the investor tab of the active intake page.
    const discuss = partnersCopyFor(locale).hero.cta;
    navLabels.investorApply = {
      href: intakeHrefFor(primaryCta, "investor"),
      label: discuss.label,
    };
  }
  footerLabels.apply = primaryCta;

  return (
    <AudienceProvider locale={locale}>
      <div data-marketing className="flex flex-1 flex-col scheme-light">
        <SiteNavbar
          locale={locale}
          labels={navLabels}
          accountEmail={staffProfile?.email ?? null}
          accountFullName={staffProfile?.full_name ?? null}
          portalHref={portalCta?.href ?? null}
          portalLabel={portalCta?.label ?? null}
        />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter
          labels={footerLabels}
          audienceSwitch={<AudienceSwitch locale={locale} />}
        />
        <AmbientMusicControlLazy />
      </div>
    </AudienceProvider>
  );
}
