import { redirect } from "next/navigation";

import { applyLabelsFor } from "@/components/marketing/apply-labels";
import { IntakeAudienceForms } from "@/components/marketing/intake-audience-forms";
import { investorIntakeLabelsFor } from "@/components/marketing/investor-intake-labels";
import { InstitutionalHero } from "@/components/marketing/institutional-hero";
import { PageCtaSection } from "@/components/marketing/page-cta-section";
import { Section, SectionHeading } from "@/components/marketing/page-elements";
import { Card, CardContent } from "@/components/ui/card";
import { contactLabelsFor } from "@/components/marketing/contact-labels";
import { EnquiryContactList } from "@/components/marketing/enquiry-contact-list";
import {
  INVESTOR_ENQUIRY_CONTACTS,
  MEDIA_ENQUIRY_CONTACTS,
} from "@/constants/enquiry-routes";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import type { AudienceRole } from "@/lib/audience/audience-storage";
import { INTAKE_AUDIENCE_PARAM } from "@/lib/marketing/intake-cta";
import type { MarketingPageCopy } from "@/types/marketing-page";

type ApplyPageContentProps = {
  locale: Locale;
  copy: MarketingPageCopy;
  mode: "register" | "apply";
  openApplications: boolean;
  /** `?as=founder|investor` from the URL, already validated. */
  initialRole: AudienceRole | null;
};

/**
 * Public intake — no login, no account. Founder and Investor forms sit
 * side by side as tabs.
 *
 * Mutual gate: only one intake path is live.
 * - applications closed → register-interest (the pack default)
 * - applications open → apply
 * The wrong path redirects and keeps the `?as=` tab.
 */
export function ApplyPageContent({
  locale,
  copy,
  mode,
  openApplications,
  initialRole,
}: ApplyPageContentProps) {
  const contactLabels = contactLabelsFor(locale);
  const keepTab = initialRole
    ? `?${INTAKE_AUDIENCE_PARAM}=${initialRole}`
    : "";
  if (mode === "apply" && !openApplications) {
    redirect(`${publicPath(locale, "register-interest")}${keepTab}`);
  }
  if (mode === "register" && openApplications) {
    redirect(`${publicPath(locale, "apply")}${keepTab}`);
  }

  return (
    <main className="bg-white">
      <InstitutionalHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        headingId={
          mode === "register" ? "register-hero-heading" : "apply-hero-heading"
        }
        patternId={mode === "register" ? "register-hero" : "apply-hero"}
        composition={mode === "register" ? "signal" : "gateway"}
        size="default"
      />

      <Section className="bg-white">
        <Card className="bg-white text-asip-ink">
          <CardContent>
            <IntakeAudienceForms
              locale={locale}
              mode={mode}
              founderLabels={applyLabelsFor(locale, mode)}
              investorLabels={investorIntakeLabelsFor(locale, mode)}
              initialRole={initialRole}
            />
          </CardContent>
        </Card>

        {mode === "register" ? (
          <div className="mt-8">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-asip-ink">
              {contactLabels.directContactsTitle}
            </h2>
            <dl className="mt-4 grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {contactLabels.mediaContactLabel}
                </dt>
                <dd className="mt-2 text-sm leading-6">
                  <EnquiryContactList
                    contacts={MEDIA_ENQUIRY_CONTACTS}
                    linkClassName="text-asip-ink"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {contactLabels.investorContactLabel}
                </dt>
                <dd className="mt-2 text-sm leading-6">
                  <EnquiryContactList
                    contacts={INVESTOR_ENQUIRY_CONTACTS}
                    linkClassName="text-asip-ink"
                  />
                </dd>
              </div>
            </dl>
          </div>
        ) : null}

        {mode === "apply" ? (
          <div className="mt-10">
            <SectionHeading
              title={copy.sectionTitle}
              description={copy.sectionDescription}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {copy.cards.map((card) => (
                <article key={card.title} className="rounded-xl border p-5 sm:p-6">
                  <h2 className="font-heading text-xl font-semibold tracking-tight">{card.title}</h2>
                  <p className="mt-3 leading-7 text-muted-foreground">{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </Section>

      {mode === "apply" && copy.ctaSection ? (
        <PageCtaSection locale={locale} cta={copy.ctaSection} />
      ) : null}
    </main>
  );
}
