import type { Metadata } from "next";

import { ApplyPageContent } from "@/components/marketing/apply-page-content";
import { marketingCopyFor } from "@/constants/marketing-copy";
import { getOpenApplications } from "@/data/settings";
import { isAudienceRole } from "@/lib/audience/audience-storage";
import { localeFromParams } from "@/lib/i18n/locale-params";
import { INTAKE_AUDIENCE_PARAM } from "@/lib/marketing/intake-cta";
import { buildMarketingMetadata } from "@/lib/seo/marketing-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = await localeFromParams(params);
  const openApplications = await getOpenApplications();
  return buildMarketingMetadata(
    locale === "fr"
      ? {
          locale,
          path: "/register-interest",
          title: "Manifester votre intérêt | Cohorte IA ASIP",
          description:
            "Manifestez votre intérêt pour la prochaine cohorte ASIP et recevez l’éligibilité, les dates et les modalités confirmées dès leur annonce.",
          // Index only while applications are closed; redirects to Apply when open.
          noIndex: openApplications,
        }
      : {
          locale,
          path: "/register-interest",
          title: "Register Interest | ASIP AI Next Cohort",
          description:
            "Register interest in the next ASIP cohort and receive confirmed eligibility, dates and application information when announced.",
          noIndex: openApplications,
        },
  );
}

/** Public — no session read. `?as=investor` opens the investor tab. */
export default async function Page({ params, searchParams }: PageProps) {
  const [locale, query, openApplications] = await Promise.all([
    localeFromParams(params),
    searchParams,
    getOpenApplications(),
  ]);
  const as = query[INTAKE_AUDIENCE_PARAM];
  const copy = marketingCopyFor(locale, "register-interest");

  return (
    <ApplyPageContent
      locale={locale}
      copy={copy}
      mode="register"
      openApplications={openApplications}
      initialRole={isAudienceRole(as) ? as : null}
    />
  );
}
