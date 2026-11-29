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
          path: "/apply",
          title: "Candidater | ASIP",
          description:
            "Préparez et présentez le profil de votre entreprise à ASIP.",
          noIndex: !openApplications,
        }
      : {
          locale,
          path: "/apply",
          title: "Apply | ASIP",
          description: "Prepare and share your ASIP venture profile.",
          // Index only when applications are formally open; closed redirects to Register Interest.
          noIndex: !openApplications,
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
  const copy = marketingCopyFor(locale, "apply");

  return (
    <ApplyPageContent
      locale={locale}
      copy={copy}
      mode="apply"
      openApplications={openApplications}
      initialRole={isAudienceRole(as) ? as : null}
    />
  );
}
