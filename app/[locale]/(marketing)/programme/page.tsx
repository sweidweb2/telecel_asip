import type { Metadata } from "next";

import { ProgrammePageContent } from "@/components/marketing/programme-page-content";
import { getPublishedCohorts } from "@/data/cohorts";
import { getOpenApplications } from "@/data/settings";
import { getCurrentUserProfile } from "@/data/users";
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
          path: "/programme",
          title: "Programme ASIP | Construire l’avantage IA",
          description:
            "Découvrez le fonctionnement d’ASIP, ce que les fondateurs y gagnent, l’orientation IA 2026 et le statut actuel des candidatures. Détails de la cohorte à venir.",
        }
      : {
          locale,
          path: "/programme",
          title: "ASIP Programme | Building the AI Advantage",
          description:
            "See how ASIP works, what founders gain, the 2026 AI direction and current application status. Cohort details coming soon.",
        },
  );
}

export default async function Page({ params }: PageProps) {
  const locale = await localeFromParams(params);
  const [cohorts, openApplications, profile] = await Promise.all([
    getPublishedCohorts(),
    getOpenApplications(),
    getCurrentUserProfile(),
  ]);
  const intake = roleIntakeCtaFor({ locale, openApplications, profile });

  return (
    <ProgrammePageContent
      locale={locale}
      cohorts={cohorts}
      openApplications={openApplications}
      intake={intake}
    />
  );
}
