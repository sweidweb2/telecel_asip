import { ImpactCaseStudiesSection } from "@/components/marketing/impact-case-studies-section";
import { ImpactHero } from "@/components/marketing/impact-hero";
import { ImpactLensesSection } from "@/components/marketing/impact-lenses-section";
import type { Locale } from "@/constants/locales";
import { impactCopyFor } from "@/constants/impact-copy";
import type { ImpactCaseStudyPublic } from "@/types/founder-story";

type ImpactPageContentProps = {
  locale: Locale;
  caseStudies?: ImpactCaseStudyPublic[];
};

/**
 * Impact marketing page — static + dynamic (build spec §4).
 * Case studies pull published founder stories. The evidence check stays
 * internal (CMS), so the public page shows no Source/Owner/Permission block.
 */
export function ImpactPageContent({
  locale,
  caseStudies = [],
}: ImpactPageContentProps) {
  const copy = impactCopyFor(locale);

  return (
    <main>
      <ImpactHero locale={locale} copy={copy.hero} />

      <ImpactLensesSection lenses={copy.lenses} />

      <ImpactCaseStudiesSection
        locale={locale}
        copy={copy.caseStudy}
        stories={caseStudies}
      />

    </main>
  );
}
